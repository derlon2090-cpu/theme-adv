function enhanceStore() {
  const one = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]
  const motion = document.body.classList.contains('ly-motion') &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  const phone = one('[data-phone]')
  if (phone && /^\+?[1-9]\d{6,14}$/.test(phone.dataset.phone.trim())) {
    phone.href = 'https://wa.me/' + phone.dataset.phone.replace(/\D/g, '') +
      '?text=' + encodeURIComponent(phone.dataset.message || '')
    phone.hidden = false
  }
  const night = one('[data-night]')
  if (night) {
    const setMode = on => {
      document.body.classList.toggle('ly-dim', on)
      night.setAttribute('aria-pressed', String(on))
    }
    try { setMode(localStorage.getItem('layen-mode') === 'dark') } catch {}
    night.onclick = () => {
      const on = night.getAttribute('aria-pressed') !== 'true'
      setMode(on)
      try { localStorage.setItem('layen-mode', on ? 'dark' : 'day') } catch {}
    }
  }
  const up = one('[data-up]')
  const progress = one('#ly-progress')
  if (up) up.onclick = () => window.scrollTo({top:0, behavior:motion ? 'smooth' : 'instant'})
  if (up || progress) {
    const update = () => {
      if (up) up.hidden = scrollY < 450
      if (progress) progress.value = scrollY * 100 / Math.max(1, document.documentElement.scrollHeight - innerHeight)
    }
    update()
    window.addEventListener('scroll', update, {passive:true})
  }

  const blocks = all('.ly-block[data-tab]').filter(b => b.dataset.tab.trim())
  if (blocks.length) {
    const nav = document.createElement('div')
    nav.className = 'ly-tabs'
    blocks[0].before(nav)
    const names = [...new Set(blocks.map(b => b.dataset.tab.trim()))]
    const buttons = ['', ...names].map((name, i) => {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.textContent = name || (document.documentElement.lang.startsWith('ar') ? 'الكل' : 'All')
      btn.setAttribute('aria-pressed', String(!i))
      btn.onclick = () => {
        buttons.forEach(b => b.setAttribute('aria-pressed', String(btn === b)))
        blocks.forEach(b => { b.hidden = !!name && b.dataset.tab.trim() !== name })
        window.dispatchEvent(new Event('resize'))
      }
      nav.append(btn)
      return btn
    })
  }

  all('.ly-compare input').forEach(input => {
    input.oninput = () => input.parentElement.style.setProperty('--cut', input.value + '%')
  })
  const percent = n => Math.min(100, Math.max(0, parseFloat(n) || 0)) + '%'
  all('.ly-look [data-x]').forEach(a => {
    a.style.left = percent(a.dataset.x)
    a.style.top = percent(a.dataset.y)
  })
  all('[data-map]').forEach(frame => {
    frame.closest('details').ontoggle = () => {
      if (!frame.hasAttribute('src') && frame.closest('details').open)
        frame.src = 'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(frame.dataset.map)
    }
  })
  all('.ly-dialog').forEach(dialog => {
    dialog.querySelector('.ly-close').onclick = () => dialog.close()
    dialog.addEventListener('close', () => dialog.querySelector('video')?.pause())
  })
  all('[data-story]').forEach(btn => {
    btn.onclick = () => btn.nextElementSibling.showModal()
  })
  all('[data-window]').forEach(a => {
    if (!a.dataset.window) return
    const dialog = all('dialog[data-code]').find(d => d.dataset.code === a.dataset.window)
    if (dialog) a.onclick = event => {
      event.preventDefault()
      dialog.showModal()
    }
  })

  const timers = all('[data-ends]').map(el => {
    const raw = el.dataset.ends.trim()
    const end = Date.parse(/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(raw) ? raw + '+03:00' : raw)
    return {el, end}
  })
  function tick() {
    let active = false
    for (const {el,end} of timers) {
      const seconds = Math.ceil((end - Date.now()) / 1000)
      el.hidden = !(seconds > 0)
      if (el.hidden) continue
      active = true
      el.textContent = [Math.floor(seconds/3600), Math.floor(seconds/60)%60, seconds%60]
        .map(n => String(n).padStart(2,'0')).join(' : ')
    }
    if (active) setTimeout(tick, 1000)
  }
  tick()
  if (!motion || !window.IntersectionObserver) return
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (target.tagName === 'VIDEO') {
        if (isIntersecting) target.play().catch(() => {})
        else target.pause()
        continue
      }
      if (!isIntersecting) continue
      observer.unobserve(target)
      if (target.classList.contains('ly-reveal')) target.classList.add('ly-visible')
      if (/^\d+$/.test(target.dataset.count)) {
        const start = performance.now()
        const step = now => {
          const fraction = Math.min(1, Math.max(0, (now-start)/900))
          target.textContent = Math.round(target.dataset.count * fraction)
          if (fraction < 1) requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      }
    }
  })
  all('.ly-reveal, .ly-slide video, [data-count]').forEach(el => observer.observe(el))
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhanceStore)
else enhanceStore()
