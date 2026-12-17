import React, { useEffect, useRef } from 'react'
import {
  WebGLRenderer,
  PerspectiveCamera,
  BufferGeometry,
  Float32BufferAttribute,
  Scene,
  Points,
  ShaderMaterial,
  AdditiveBlending,
  NormalBlending
} from 'three'

// The GPU layer occupies only the visible viewport. The same SVG curves remain
// the authoritative pick targets and work on hosts without WebGL.
export function SpatialField({ port }) {
  const layer = useRef()
  useEffect(() => {
    const canvas = layer.current,
      host = port.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false })
    if (!gl) return
    let renderer
    try {
      renderer = new WebGLRenderer({ canvas, context: gl, alpha: true })
    } catch {
      return
    }
    const scene = new Scene(),
      cam = new PerspectiveCamera(45, 1, 1, 3000)
    const material = new ShaderMaterial({
      uniforms: { phase: { value: 0 } },
      vertexShader: `
   uniform float phase;
   attribute vec3 rgb;
   attribute float offset;
   varying vec3 tint;
   varying float alpha;
   void main(){
    vec3 p=position;
    float pulse=pow(max(0.,cos(offset-phase)),8.);
    p.y+=sin(offset+phase*.45)*1.8;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=offset<0.?2.:3.+pulse*5.;
    tint=rgb;
    alpha=offset<0.?.32:.18+.68*pulse;
   }`,
      fragmentShader: `
   varying vec3 tint;
   varying float alpha;
   void main(){
    float r=length(gl_PointCoord-.5)*2.;
    gl_FragColor=vec4(tint,alpha*(1.-smoothstep(0.,1.,r)));
   }`,
      depthWrite: false,
      transparent: true,
      blending: AdditiveBlending
    })
    let points,
      frame,
      then = 0,
      dirty = true,
      visible = true,
      mx = 0,
      my = 0
    const rebuild = () => {
      const w = host.clientWidth,
        h = host.clientHeight
      if (!w || !h) return
      const d = h / 2 / Math.tan(Math.PI / 8)
      cam.aspect = w / h
      cam.position.z = d
      cam.updateProjectionMatrix()
      renderer.setSize(w, h, false)
      const pos = [],
        color = [],
        offset = []
      function point(x, y, z, rgb, t) {
        const k = (d - z) / d
        pos.push((x - w / 2) * k, (h / 2 - y) * k, z)
        color.push(...rgb)
        offset.push(t)
      }
      const palette = getComputedStyle(host)
      const light = surface?.dataset.mode === 'paper'
      material.blending = light ? NormalBlending : AdditiveBlending
      const rgbFor = (value) => {
        const hex = value.startsWith('var(') ? palette.getPropertyValue(value.slice(4, -1)).trim() : value
        return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      }
      const dust = rgbFor('var(--particle)')
      const bounds = host.getBoundingClientRect()
      for (let i = 1; i <= Math.min(450, (w * h) / 1300); i++)
        point(((i * 17.31) % 1) * w, ((i * 37.7237) % 1) * h, -(i % 83) * 4, dust, -i)
      for (const path of host.querySelectorAll('[data-rail]')) {
        const rect = path.getBoundingClientRect()
        if (
          rect.right < bounds.left ||
          rect.left > bounds.right ||
          rect.bottom < bounds.top ||
          rect.top > bounds.bottom
        )
          continue
        const matrix = path.getScreenCTM()
        if (!matrix) continue
        const length = path.getTotalLength(),
          hex = path.dataset.rail
        const rgb = rgbFor(hex)
        for (let j = 0; j < Math.min(180, length / 2); j++) {
          const u = j / Math.min(180, length / 2)
          const p = path.getPointAtLength(length * u).matrixTransform(matrix)
          const spin = u * 11,
            amp = Math.sin(u * Math.PI)
          point(
            p.x - bounds.left,
            p.y - bounds.top + Math.sin(spin) * amp * 9,
            Math.cos(spin) * amp * 75,
            rgb,
            u * 6.28
          )
        }
      }
      if (points) {
        scene.remove(points)
        points.geometry.dispose()
      }
      const geom = new BufferGeometry()
      geom.setAttribute('position', new Float32BufferAttribute(pos, 3))
      geom.setAttribute('rgb', new Float32BufferAttribute(color, 3))
      geom.setAttribute('offset', new Float32BufferAttribute(offset, 1))
      points = new Points(geom, material)
      scene.add(points)
    }
    const draw = (now) => {
      frame = 0
      if (!visible || gl.isContextLost()) return
      if (now - then > 33 || dirty) {
        if (dirty) {
          rebuild()
          dirty = false
        }
        then = now
        cam.position.x = mx
        cam.position.y = my
        cam.lookAt(0, 0, 0)
        material.uniforms.phase.value = reduced.matches ? 0 : now * 0.0015
        renderer.render(scene, cam)
        canvas.dataset.ready = 'true'
      }
      if (!reduced.matches) frame = requestAnimationFrame(draw)
    }
    const refresh = () => {
      dirty = true
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const move = (e) => {
      if (reduced.matches) return
      const r = host.getBoundingClientRect()
      mx = ((e.clientX - r.left) / r.width - 0.5) * 16
      my = ((e.clientY - r.top) / r.height - 0.5) * 12
    }
    const resize = new ResizeObserver(refresh)
    resize.observe(host)
    const changes = new MutationObserver(refresh)
    const surface = host.closest('.dwTerminal')
    if (surface) changes.observe(surface, { attributes: true, attributeFilter: ['data-mode'] })
    changes.observe(host, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['d', 'viewBox', 'transform', 'data-rail', 'width']
    })
    const view = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      refresh()
    })
    view.observe(host)
    host.addEventListener('scroll', refresh)
    host.addEventListener('pointermove', move)
    canvas.addEventListener('webglcontextrestored', refresh)
    reduced.addEventListener('change', refresh)
    refresh()
    return () => {
      cancelAnimationFrame(frame)
      changes.disconnect()
      resize.disconnect()
      view.disconnect()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('scroll', refresh)
      canvas.removeEventListener('webglcontextrestored', refresh)
      reduced.removeEventListener('change', refresh)
      points?.geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [port])
  return <canvas className="dwSpace" ref={layer} aria-hidden="true" />
}
