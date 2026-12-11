(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. Teks mengetik */
  const tw = document.getElementById('typewriter');
  if (tw) {
    const text = tw.dataset.text || '';
    if (reduce) tw.textContent = text;
    else {
      let i = 0;
      setTimeout(function tick() {
        tw.textContent = text.slice(0, ++i);
        if (i < text.length) setTimeout(tick, 45 + Math.random() * 60);
      }, 1100);
    }
  }

  /* 2. Jam digital */
  const clock = document.getElementById('clock');
  if (clock) {
    const pad = n => String(n).padStart(2, '0');
    const upd = () => { const d = new Date(); clock.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
    upd(); setInterval(upd, 1000);
  }

  /* 3. Kartu link: kilau, tilt 3D, sorotan kursor, ripple */
  document.querySelectorAll('.link-card').forEach(card => {
    const shine = document.createElement('span');
    shine.className = 'shine'; shine.setAttribute('aria-hidden', 'true');
    card.appendChild(shine);

    if (fine && !reduce) {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
        const rx = ((y / r.height) - .5) * -9, ry = ((x / r.width) - .5) * 9;
        card.style.transform = `translateY(-4px) scale(1.015) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    }

    card.addEventListener('pointerdown', e => {
      if (reduce) return;
      const r = card.getBoundingClientRect();
      const rp = document.createElement('span');
      rp.className = 'ripple';
      rp.style.left = (e.clientX - r.left) + 'px';
      rp.style.top = (e.clientY - r.top) + 'px';
      card.appendChild(rp);
      setTimeout(() => rp.remove(), 750);
    });
  });

  /* 4. Cahaya mengikuti kursor */
  const glow = document.querySelector('.cursor-glow');
  if (glow && fine && !reduce) {
    let tx = 0, ty = 0, x = 0, y = 0;
    window.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; glow.classList.add('on'); });
    document.addEventListener('mouseleave', () => glow.classList.remove('on'));
    (function loop() {
      x += (tx - x) * .12; y += (ty - y) * .12;
      glow.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(loop);
    })();
  }

  /* 5. Kotak-kotak kecil melayang naik */
  if (!reduce) {
    setInterval(() => {
      if (document.hidden) return;
      const s = document.createElement('span');
      const size = 8 + Math.random() * 26;
      s.className = 'float-square';
      s.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}vw;bottom:-40px;animation-duration:${9 + Math.random() * 9}s`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 19000);
    }, 1400);
  }

  /* 6. Parallax halus pada avatar */
  const avatar = document.querySelector('.avatar');
  if (avatar && fine && !reduce) {
    window.addEventListener('mousemove', e => {
      const dx = (e.clientX / innerWidth - .5) * 10, dy = (e.clientY / innerHeight - .5) * 10;
      avatar.style.transform = `translate(${dx}px, ${dy}px)`;
    });
  }
})();
