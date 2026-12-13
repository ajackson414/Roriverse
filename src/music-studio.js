// Each beat cell is a bit set of notes, from middle C through high C.
// This function is also called by save normalization during startup.
function readMusicProjects(raw) {
  return Array.from({ length: 3 }, (_, i) => {
    const p = raw?.[i];
    const integer = (n, lo, hi, fallback) => Number.isInteger(n) && n >= lo && n <= hi ? n : fallback;
    const order = Array.isArray(p?.order) ? p.order.filter(n => integer(n, 0, 3, -1) >= 0).slice(0, 16) : [];
    return {
      name: typeof p?.name === 'string' ? p.name.slice(0, 28) : 'My song ' + (i + 1),
      bpm: integer(p?.bpm, 60, 160, 100),
      order: order.length ? order : [0],
      parts: Array.from({ length: 4 }, (_, part) =>
        Array.from({ length: 6 }, (_, track) =>
          Array.from({ length: 8 }, (_, step) =>
            integer(p?.parts?.[part]?.[track]?.[step], 0, track < 3 ? 1 : 255, 0)))),
      mix: Array.from({ length: 7 }, (_, k) => {
        const m = p?.mix?.[k];
        return { volume: integer(m?.volume, 0, 100, 75), pitch: integer(m?.pitch, -12, 12, 0),
          mute: m?.mute === true, echo: m?.echo === true };
      }),
    };
  });
}

(() => {
  const tracks = ['Kick', 'Snare', 'Hat', 'Bass', 'Keys', 'Bells', 'Voice'];
  const colors = ['#ff93b2', '#ffbb72', '#ffe16d', '#70e2c2', '#85caff', '#cfabff', '#ffa7dc'];
  const notes = ['C','D','E','F','G','A','B','C↑'];
  const semis = [0, 2, 4, 5, 7, 9, 11, 12];
  const letters = 'ABCD';
  const beats = ['1','&','2','&','3','&','4','&'];
  const dialog = document.createElement('dialog');
  dialog.className = 'music';
  document.body.append(dialog);
  const find = sel => dialog.querySelector(sel);
  let slot = 0, part = 0, track = 4, note = 0, tab = 'Compose', lesson = 0, history = [];
  let ctx, bus, timer, recording, playing, generation = 0, message = '', muted, rendering = false;
  // Audio never enters game saves or backups.
  let vocals = [];
  let live = false, origin = 0, whole = false;
  const vocalIndex = () => whole ? 4 : part;
  const songTake = () => vocals[slot][4];
  const project = () => state.music[slot];
  const pattern = () => project().parts[part];
  const beat = () => 30 / project().bpm;
  const pitches = mask => notes.flatMap((_, n) => mask & (1 << n) ? [n] : []);
  const button = (action, label, on = false, attrs = '') =>
    `<button data-act="m12${action}" class="${on ? 'chosen' : ''}" ${attrs}>${label}</button>`;
  const group = (items, current, cmd) => items.map((x,i) =>
    button(cmd + ':' + i, x, i === current, `aria-pressed="${i === current}"`)).join('');
  function remember() {
    history.push(JSON.stringify(project()));
    if (history.length > 40) history.shift();
  }
  function audio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw Error('Audio unavailable');
    ctx ||= new Audio();
    if (ctx.state !== 'running') ctx.resume().catch(() => say('Tap Play to start audio.'));
    if (!bus) {
      bus = ctx.createDynamicsCompressor();
      bus.connect(ctx.destination);
    }
    return bus;
  }
  // The same synthesizer renders live notes and the WAV file.
  const noise = new WeakMap();
  function hit(out, k, mask, time, clip, length = Infinity, mix = project().mix[k]) {
    if (!mask || mix.mute || !mix.volume || (k === 6 && !clip)) return;
    const ac = out.context;
    const rate = 2 ** (mix.pitch / 12);
    const keys = pitches(mask);
    for (const n of keys) {
      const gain = ac.createGain();
      const volume = mix.volume / 100 / Math.sqrt(keys.length);
      const freq = 261.63 * rate * 2 ** (semis[n] / 12);
      let src, duration, level;
      if (k === 6) {
        src = ac.createBufferSource();
        src.buffer = clip;
        src.playbackRate.value = rate;
        duration = Math.min(length, clip.duration / rate);
        level = volume;
      } else if (k === 1 || k === 2) {
        if (!noise.has(ac)) {
          const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
          const data = b.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
          noise.set(ac, b);
        }
        src = ac.createBufferSource();
        src.buffer = noise.get(ac);
        const filter = ac.createBiquadFilter();
        filter.type = k === 1 ? 'bandpass' : 'highpass';
        filter.frequency.value = (k === 1 ? 1500 : 7000) * rate;
        src.connect(filter).connect(gain);
        duration = k === 1 ? .19 : .085;
        level = volume * (k === 1 ? .65 : .32);
      } else {
        src = ac.createOscillator();
        src.type = k === 4 ? 'triangle' : 'sine';
        src.frequency.setValueAtTime([160 * rate, 0, 0, freq / 4, freq, freq * 2][k], time);
        if (!k) src.frequency.exponentialRampToValueAtTime(43 * rate, time + .1);
        duration = [.26, 0, 0, beat() * 1.5, .48, .85][k];
        level = volume * [.64, 0, 0, .44, .24, .16][k];
      }
      if (k !== 1 && k !== 2) src.connect(gain);
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(level, time + .005);
      if (k === 6) gain.gain.setValueAtTime(level, time + Math.max(.005, duration - .015));
      gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
      gain.connect(out);
      if (mix.echo) {
        const echo = ac.createDelay();
        echo.delayTime.value = beat();
        const wet = ac.createGain();
        wet.gain.value = .32;
        gain.connect(echo).connect(wet).connect(out);
      }
      src.start(time);
      src.stop(time + duration);
    }
  }
  function schedule(out, section, step, time, backing = false, bar = -1) {
    project().parts[section].forEach((row,k) => hit(out, k, row[step], time));
    if (step || backing) return;
    if (bar >= 0 && songTake()) {
      if (bar === 0) hit(out, 6, 1, time, songTake(), beat() * 8 * project().order.length);
    } else hit(out, 6, 1, time, vocals[slot][section], beat() * 8);
  }
  function stop() {
    clearInterval(timer);
    playing = null;
    live = false;
    bus?.disconnect();
    bus = null;
    dialog.querySelectorAll('.now').forEach(el => el.classList.remove('now'));
    if (find('#music-clock')) find('#music-clock').textContent = 'Ready';
  }
  function play(song = false, backing = false, capture = false) {
    stop();
    const out = audio();
    const sequence = song ? [...project().order] : [part];
    const start = ctx.currentTime + .045;
    origin = start;
    live = capture;
    let next = 0, last = -1;
    playing = song ? 'song' : 'loop';
    function tick() {
      const position = (ctx.currentTime - start) / beat();
      const index = Math.floor(position);
      if (next < index) next = index;
      while (next < position + .1 / beat()) {
        if (backing && next >= 8 * sequence.length) break;
        const bar = Math.floor(next / 8) % sequence.length;
        const at = start + next * beat();
        schedule(out, sequence[bar], next % 8, at, backing, song ? bar : -1);
        if (capture && next % 2 === 0) click(out, at, next % 8 === 0);
        next++;
      }
      if (last === index || index < 0 || (backing && index >= 8 * sequence.length)) return;
      last = index;
      const section = sequence[Math.floor(index / 8) % sequence.length];
      find('#music-clock').textContent = letters[section] + ' · ' + beats[index % 8];
      dialog.querySelectorAll('[data-step]').forEach(el =>
        el.classList.toggle('now', section === part && Number(el.dataset.step) === index % 8));
    }
    tick();
    timer = setInterval(tick, 25);
  }
  function click(out, at, accent) {
    const osc = ctx.createOscillator(), volume = ctx.createGain();
    osc.frequency.value = accent ? 1200 : 840;
    volume.gain.setValueAtTime(.09, at);
    volume.gain.exponentialRampToValueAtTime(.0001, at + .06);
    osc.connect(volume).connect(out);
    osc.start(at);
    osc.stop(at + .07);
  }
  function say(text) {
    message = text;
    if (find('#music-message')) find('#music-message').textContent = text;
  }
  function release(take) {
    clearTimeout(take.timer);
    if (take.recorder?.state === 'recording') take.recorder.stop();
    take.stream?.getTracks().forEach(t => t.stop());
  }
  function cancel() {
    const take = recording;
    recording = null;
    if (take) release(take);
    stop();
  }
  async function record() {
    stop();
    const take = recording = {};
    say('Waiting for microphone permission…');
    draw();
    try {
      audio();
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw Error();
      take.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (recording !== take) return release(take);
      const recorder = take.recorder = new MediaRecorder(take.stream);
      recorder.onerror = () => {
        if (recording !== take) return;
        cancel();
        say('Microphone interrupted. Please try again.');
        draw();
      };
      const chunks = [];
      recorder.ondataavailable = e => chunks.push(e.data);
      recorder.onstop = async () => {
        if (recording !== take) return;
        release(take);
        stop();
        say('Getting your take ready…');
        try {
          const bytes = await new Blob(chunks, { type: recorder.mimeType }).arrayBuffer();
          const clip = await ctx.decodeAudioData(bytes);
          if (recording !== take) return;
          vocals[slot][vocalIndex()] = clip;
          say('Take ready! Play ' + (whole ? 'Song' : 'Loop') + ' or change Voice pitch in Mix.');
        } catch {
          if (recording !== take) return;
          say('Couldn’t read this take. Try recording again.');
        }
        recording = null;
        draw();
      };
      let count = 4;
      function countdown() {
        if (recording !== take) return;
        if (count) {
          say('Get ready… ' + count--);
          click(audio(), ctx.currentTime, count === 3);
          take.timer = setTimeout(countdown, beat() * 2000);
        } else {
          try {
            recorder.start();
            play(whole, true);
            say('🔴 Recording · Sing now!');
            const bars = whole ? project().order.length : 1;
            take.timer = setTimeout(() => release(take), beat() * bars * 8000 + 45);
          } catch {
            cancel();
            say('Recording could not start. Try again.');
            draw();
          }
        }
      }
      countdown();
    } catch {
      release(take);
      if (recording !== take) return;
      recording = null;
      say('Microphone unavailable. Check browser permission and use HTTPS. Instruments still work.');
      draw();
    }
  }
  function wav(buffer) {
    const samples = buffer.getChannelData(0);
    const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
    function label(at, word) {
      [...word].forEach((c,i) => view.setUint8(at + i, c.charCodeAt(0)));
    }
    label(0,'RIFF'); label(8,'WAVEfmt '); label(36,'data');
    for (const [at,num] of [[4,view.byteLength-8],[16,16],[24,buffer.sampleRate],[28,buffer.sampleRate*2],[40,view.byteLength-44]])
      view.setUint32(at,num,true);
    for (const [at,num] of [[20,1],[22,1],[32,2],[34,16]]) view.setUint16(at,num,true);
    samples.forEach((v,i) => view.setInt16(44+i*2, Math.max(-1, Math.min(1,v))*32767, true));
    return new Blob([view.buffer], {type:'audio/wav'});
  }
  async function downloadSong() {
    stop();
    const session = generation;
    rendering = true;
    say('Making your WAV file…');
    draw();
    try {
      const order = project().order;
      const offline = new OfflineAudioContext(1, Math.ceil((order.length * beat() * 8 + 1.5)*44100), 44100);
      const out = offline.createDynamicsCompressor();
      out.connect(offline.destination);
      order.forEach((section,i) => {
        for (let j=0;j<8;j++) schedule(out, section, j, (i*8+j)*beat(), false, i);
      });
      const result = await offline.startRendering();
      if (session !== generation) return;
      const link = document.createElement('a');
      link.download = (project().name || 'Rori') + '.wav';
      link.href = URL.createObjectURL(wav(result));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      say('Song exported with the voices in your arrangement.');
    } catch {
      if (session === generation) say('Couldn’t export audio in this browser.');
    } finally {
      if (session === generation) { rendering = false; draw(); }
    }
  }
  function lessons() {
    const [kick,snare,hat,bass,keys,bells] = pattern();
    const used = row => new Set(row.flatMap(pitches)).size;
    return [
      ['Find the pulse', 'Tap Kick on 1 and 3. Press Loop and count 1, 2, 3, 4. The pulse is the steady beat you feel.', kick[0] && kick[4]],
      ['Build a backbeat', 'Put Snare on 2 and 4. Hear how it answers the kick? That answering rhythm is called a backbeat.', snare[2] && snare[6]],
      ['Play between beats', 'Say “one and two and…” and add Hat on each &. These halfway points are eighth notes.', [1,3,5,7].every(i => hat[i])],
      ['Give it a bass line', 'Choose Bass and a piano key, then tap a square. Try C on 1 and G on 3. Low notes give the beat a foundation.', used(bass) >= 2],
      ['Write a melody', 'Choose Keys or Bells. Pick a note, place it, then try two other notes in other squares. Leave a gap so the tune can breathe.', [keys,bells].some(row => used(row)>=3 && row.filter(Boolean).length>=3 && row.includes(0))],
      ['Make a chord', 'On Keys, place C, E and G on the same square. Three notes played together like this make a C major chord.', keys.some(mask => (mask & 21) === 21)],
      ['Change the sound', 'In Mix, move a pitch slider up 12 semitones. The same note now sounds an octave higher. Listen, then try lowering it.', project().mix.some(m => m.pitch === 12)],
      ['Arrange a song', 'Copy A to B in Song, then change a note in B. Arrange A, B, A to bring back your opening theme.', project().order.join('').includes('010') && JSON.stringify(project().parts[0]) !== JSON.stringify(project().parts[1])],
    ];
  }
  // Audition the lesson without overwriting notes or borrowing muted mixer settings.
  function example() {
    stop();
    const out = audio();
    const start = ctx.currentTime + .05;
    const demo = (k, mask, i) => hit(out, k, mask, start + beat()*i, null, Infinity,
      { volume: 70, pitch: 0 });
    if (lesson < 4) {
      for (let i=0; i<8; i++) {
        if (i%4 === 0) demo(0, 1, i);
        if (lesson >= 1 && i%4 === 2) demo(1, 1, i);
        if (lesson >= 2 && i%2) demo(2, 1, i);
        if (lesson === 3 && i%4 === 0) demo(3, i === 0 ? 1 : 16, i);
      }
    } else {
      const examples = [
        [1,0,4,0,16,0,4,0],
        [1,4,16,0,21,0,21,0],
        [1,0,128,0,1,0,128,0],
        [1,4,16,0,32,8,2,0,1,4,16,0],
      ];
      examples[lesson-4].forEach((mask,i) => demo(4,mask,i));
    }
    say('Example · ' + lessons()[lesson][0]);
  }
  function coach() {
    const list = lessons();
    const [title,tip,done] = list[lesson];
    return `<div class="music-line">${button('prev','‹',false,'aria-label="Previous lesson"')}
      <b>${done ? '✓ ' : ''}${lesson+1}/8 · ${title}</b>
      ${button('next','›',false,'aria-label="Next lesson"')}</div><p>${tip}</p>
      <div class="music-line">${button('example','♫ Hear it')}${done ? '<strong>✓ You did it!</strong>' : ''}</div>`;
  }
  function compose() {
    return `<div class="music-grid">
      <b>Count</b>${beats.map((b,i)=>`<b data-step="${i}">${b}</b>`).join('')}
      ${pattern().map((row,k) => {
        const color = `style="--tone:${colors[k]}"`;
        return button('track:'+k, tracks[k], k===track, color) + row.map((mask,i) => {
          const label = k<3 ? '●' : pitches(mask).map(n=>notes[n]).join('');
          return button('cell:'+k+':'+i, mask ? label : '', !!mask,
            `${color} data-step="${i}" aria-label="${tracks[k]} step ${i+1} ${mask ? label : 'empty'}" aria-pressed="${!!mask}"`);
        }).join('');
      }).join('')}
    </div>
    <div class="music-line"><b>${tracks[track]} · ${track < 3 ? 'Drum pad' : notes[note]}</b>
    ${button('undo','↶ Undo',false,history.length?'':'disabled')}${button('clear','Clear row')}</div>
    <div class="music-keys">${group(notes,note,'key')}</div>
    <div class="music-line">${button('live',live?'■ Finish live take':'● Play keys into loop',live)}</div>
    <p>${live ? 'Play along with the clicks! Your keys snap to the nearest square. Finish to stop adding notes.' : 'Play a key, then tap a square to add that note. Tap it again to remove it. Stack notes for chords.'} Use A S D F G H J K on a computer.</p>
    <div class="music-line"><b>Try a groove</b>${button('demo:0','Pop')}${button('demo:1','Bounce')}</div>
    <p>Grooves replace only the three drum rows.</p>`;
  }
  function slider(label,id,value,min,max) {
    return `<label>${label} <output>${value}</output><input type="range" data-mix="${id}" min="${min}" max="${max}" value="${value}"></label>`;
  }
  function mixer() {
    return `<p>Volume balances the layers. Pitch moves in semitones. Try muting a track to hear what it adds.</p>` +
      project().mix.map((m,i)=>`<div class="music-strip" style="--tone:${colors[i]}">
        <div class="music-line"><b>${tracks[i]}</b>${button('mute:'+i,m.mute?'Muted':'Mute',m.mute)}${button('echo:'+i,'Echo',m.echo)}</div>
        <div class="music-line">${slider('Volume','volume:'+i,m.volume,0,100)}${slider('Pitch','pitch:'+i,m.pitch,-12,12)}</div></div>`).join('');
  }
  function voice() {
    const clip = vocals[slot][vocalIndex()];
    const bars = whole ? project().order.length : 1;
    return `<h3>🎙 Voice · ${whole ? 'Whole song' : 'Part ' + letters[part]}</h3>
      <div class="music-line">${group(['This part','Whole song'], Number(whole), 'scope')}</div>
      <p>A whole-song vocal takes the place of part vocals in playback and export. Loop still plays the part vocal.</p>
      <p>Wear headphones so the mic hears only you. Count four clicks, then sing, beatbox or clap for ${bars} ${bars===1?"bar":"bars"} (${(8*bars*beat()).toFixed(1)} seconds).</p>
      <div class="music-line">${button('record', clip ? '● Record again' : '● Record',true)}
      ${clip ? button('hear','Listen') + button('delete','Delete take') : ''}</div>
      <p>${clip ? 'Recording again replaces this take.' : 'No take yet.'} Pitch changes voice speed too. Changing tempo can cut a take short.</p>
      <p><b>Private on this device.</b> Voice clears when you leave the studio. Download your song to keep a copy with your voice.</p>`;
  }
  function song() {
    const p = project();
    return `<label>Song name <input id="music-name" maxlength="28" value="${safeText(p.name)}"></label>
      <p>Three projects save automatically on this device. Pick a slot to switch songs.</p>
      <div class="music-line">${group(state.music.map(s => safeText(s.name || 'Untitled')), slot, 'slot')}</div>
      <h3>Arrange · ${p.order.length}/16 bars</h3>
      <p>Each part is one bar of four beats. Tap a letter below to add it to the end of your song. Tap a bar in the order to remove it.</p>
      <div class="music-order">${p.order.map((v,i)=>button('remove:'+i, letters[v],v===part, `aria-label="Remove bar ${i+1} ${letters[v]}"`)).join('')}</div>
      <div class="music-line">${group(['+ A','+ B','+ C','+ D'],-1,'append')}</div>
      <h3>Copy notes from ${letters[part]} to…</h3>
      <div class="music-line">${[0,1,2,3].map(i=>button('copy:'+i, letters[i],false, i===part?'disabled':'')).join('')}${button('undo','Undo',false,history.length?'':'disabled')}</div>
      <p>This replaces the notes in the destination part. Voice stays separate.</p>
      ${button('export','↓ Download song · WAV',true)}
      <p>Includes the bars above and ${songTake() ? 'the whole-song vocal' : 'their individual voice takes'} unless Voice is muted.</p>`;
  }
  const tabs = { Compose: compose, Mix: mixer, Voice: voice, Song: song };
  function draw() {
    const active = document.activeElement?.dataset.act;
    const scroll = dialog.scrollTop;
    const clock = playing && find('#music-clock')?.textContent || 'Ready';
    const p = project();
    const hasVoice = vocals.some(clips => clips.some(Boolean));
    dialog.innerHTML = `<header><div class="music-line"><h2>♫ Rori’s Studio</h2>${button('close',hasVoice?'Leave & clear takes':'✕',false,hasVoice?'':'aria-label="Leave studio"')}</div>
      <div class="music-line"><b>${safeText(p.name || 'Untitled')}</b><span id="music-clock">${clock}</span></div>
      ${recording ? button('cancel','Cancel recording',true) : `<div class="music-line">
        ${button('loop','▶ Loop',playing==='loop')}${button('song','▶ Song',playing==='song')}${button('stop','■ Stop')}
        ${button('sound',muted?'Unmute':'Mute',false,'aria-label="Toggle studio sound"')}</div>`}
      <div id="music-message" role="status">${safeText(message)}</div></header>
      <fieldset ${recording || rendering ? 'disabled' : ''}>
        <div class="music-line music-controls">${slider('BPM','bpm',p.bpm,60,160)}${group([...letters],part,'part')}</div>
        <div class="music-line music-tabs">${group(Object.keys(tabs),Object.keys(tabs).indexOf(tab),'tab')}</div>
        <div class="music-body"><section>${tabs[tab]()}</section>
        <aside><div id="music-coach">${coach()}</div>
        <p>Loop repeats the selected part. Song plays the order you build in Song. BPM means beats per minute.</p>
        <p>Notes save automatically. Voice lasts until you close the studio.</p></aside></div>
      </fieldset>`;
    if (playing) {
      const step = Math.floor((ctx.currentTime - origin) / beat()) % 8;
      if (clock.startsWith(letters[part])) dialog.querySelectorAll('[data-step="' + step + '"]').forEach(el => el.classList.add('now'));
    }
    if (active?.startsWith("m12")) find(`[data-act="${active}"]`)?.focus({preventScroll:true});
    dialog.scrollTop = scroll;
  }
  function leave() {
    generation++;
    cancel();
    vocals = [];
    rendering = false;
    dialog.close();
    dialog.innerHTML = '';
  }
  dialog.addEventListener('cancel', e => { e.preventDefault(); leave(); });
  navigationHooks.push(() => { if (dialog.open) leave(); });
  window.addEventListener('pagehide', () => { if (dialog.open) leave(); });
  document.addEventListener('visibilitychange', () => {
    if (dialog.open && document.hidden) {
      cancel();
      say('Paused while you were away.');
      draw();
    }
  });
  dialog.addEventListener('keydown', e => {
    if (tab !== 'Compose' || e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
    const n = 'asdfghjk'.indexOf(e.key.toLowerCase());
    if (n >= 0) {
      e.preventDefault();
      find('[data-act="m12key:'+n+'"]')?.click();
    }
  });
  dialog.addEventListener('input', e => {
    const input = e.target;
    if (input.id === 'music-name') {
      project().name = input.value;
      find('header b').textContent = input.value;
      find('[data-act="m12slot:'+slot+'"]').textContent = input.value || 'Untitled';
    } else if (input.dataset.mix) {
      const [key,i] = input.dataset.mix.split(':');
      const value = Number(input.value);
      if (key === 'bpm') {
        project().bpm = value;
        if (playing) play(playing === 'song',false,live);
      } else project().mix[i][key] = value;
      input.previousElementSibling.textContent = value;
      find('#music-coach').innerHTML = coach();
    }
    save();
  });
  dialog.addEventListener('change', e => {
    if (e.target.dataset.mix === 'bpm' && tab === 'Voice') find('.music-body section').innerHTML = voice();
  });
  registerActivityActions('m12', action => {
    const [cmd,x,y] = action.slice(3).split(':');
    const i = Number(x), j = Number(y);
    if (cmd === 'open' && !dialog.open) {
      if (page !== 'arcade' && !(page === 'house' && studio3().room === 'musicroom')) return;
      state.music ||= readMusicProjects();
      vocals = [[],[],[]];
      history = [];
      tab = 'Compose';
      whole = false;
      muted = !!count('muteV2');
      message = muted ? 'Sound is muted. Tap Unmute to hear your studio.' : '';
      draw();
      dialog.showModal();
      dialog.scrollTop = 0;
      return;
    }
    if (!dialog.open) return;
    if (cmd === 'close') return leave();
    if (cmd === 'cancel') { cancel(); say('Recording cancelled.'); draw(); return; }
    if (recording || rendering) return;
    const p = project();
    const row = pattern();
    message = '';
    try {
      if (cmd === 'sound') { muted = !muted; stop(); }
      if (muted && ['loop','song','record','hear','live','example'].includes(cmd)) {
        say('Tap Unmute to hear the studio.');
        return;
      }
      if (cmd === 'loop' || cmd === 'song') play(cmd === 'song');
      if (cmd === 'stop') stop();
      if (cmd === 'example') example();
      if (cmd === 'part') { stop(); part = i; whole = false; }
      if (cmd === 'slot') { stop(); slot = i; part = 0; history = []; whole = false; }
      if (cmd === 'tab') {
        if (live) stop();
        tab = Object.keys(tabs)[i];
      }
      if (cmd === 'prev' || cmd === 'next') stop();
      if (cmd === 'prev') lesson = (lesson+7)%8;
      if (cmd === 'next') lesson = (lesson+1)%8;
      if (cmd === 'scope') { stop(); whole = !!i; }
      if (cmd === 'record') return record();
      if (cmd === 'live') {
        if (live) stop();
        else {
          if (track < 3) track = 4;
          play(false,false,true);
        }
      }
      if (cmd === 'export') return downloadSong();
      if (cmd === 'delete') { stop(); vocals[slot][vocalIndex()] = null; }
      if (cmd === 'hear') { stop(); hit(audio(),6,1,ctx.currentTime,vocals[slot][vocalIndex()]); }
      if (cmd === 'track' || cmd === 'key') {
        if (cmd === 'track') track = i;
        else { note = i; if (track < 3) track = 4; }
        if (!muted) hit(audio(),track,track<3?1:1<<note,ctx.currentTime);
        if (live && cmd === 'key') {
          const step = Math.max(0, Math.round((ctx.currentTime-origin)/beat())) % 8;
          remember();
          row[track][step] |= 1 << note;
        }
      }
      if (cmd === 'cell') {
        remember();
        track = i;
        row[i][j] ^= i<3 ? 1 : 1<<note;
        if (!muted && !playing) hit(audio(),i,row[i][j],ctx.currentTime);
      }
      if (cmd === 'undo' && history.length) { stop(); state.music[slot] = JSON.parse(history.pop()); }
      if (cmd === 'clear') { remember(); row[track].fill(0); }
      if (cmd === 'demo') {
        remember();
        const rhythm = i ? ['10010100','00100010','01010101'] : ['10001000','00100010','11111111'];
        rhythm.forEach((s,k) => row[k] = [...s].map(Number));
      }
      if (cmd === 'mute' || cmd === 'echo') p.mix[i][cmd] = !p.mix[i][cmd];
      if (cmd === 'copy') {
        stop(); remember();
        p.parts[i] = row.map(line => [...line]);
        part = i;
        say('Copied! Change some notes in ' + letters[i] + '.');
      }
      if (cmd === 'append' && p.order.length < 16) { stop(); remember(); p.order.push(i); }
      if (cmd === 'remove' && p.order.length > 1) { stop(); remember(); p.order.splice(i,1); }
    } catch {
      say('Audio couldn’t start. Try reopening the studio.');
    }
    save();
    draw();
  });
})();
