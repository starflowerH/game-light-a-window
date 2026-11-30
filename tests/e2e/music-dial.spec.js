import { test, expect } from '@playwright/test'
import { GameHarness } from './helpers/game-harness.js'

test.describe('Music dial browser interactions', () => {
  test('opens the coach, selects a track with a real rotary drag, and closes cleanly', async ({ page }) => {
    const harness = new GameHarness(page)
    const audioRequests = []
    const shadowWarnings = []
    page.on('request', request => {
      if (new URL(request.url()).pathname.toLowerCase().endsWith('.mp3')) {
        audioRequests.push(request.url())
      }
    })
    page.on('console', message => {
      if (message.type() === 'warning' && message.text().includes('PCFSoftShadowMap')) {
        shadowWarnings.push(message.text())
      }
    })
    await harness.setup()

    // Bundled music stays lazy until the player chooses to start it.
    expect(audioRequests).toHaveLength(0)
    expect(shadowWarnings).toHaveLength(0)

    const dial = page.locator('#music-dial')
    const pill = dial.locator('[data-dial-pill]')
    const coach = dial.locator('.md-coach')

    await expect(coach).toContainText('配乐指引 1/2', { timeout: 5000 })

    const pillCancel = await page.evaluate(() => {
      const game = window.__game
      const pill = document.querySelector('#music-dial [data-dial-pill]')
      const rect = pill.getBoundingClientRect()
      const pointerId = 72
      const clientY = rect.top + rect.height / 2
      const pointerInit = { bubbles: true, cancelable: true, pointerId, pointerType: 'mouse', button: 0, clientX: rect.left + 8 }

      pill.dispatchEvent(new window.PointerEvent('pointerdown', { ...pointerInit, clientY }))
      window.dispatchEvent(new window.PointerEvent('pointermove', { ...pointerInit, clientY: clientY + 30 }))
      window.dispatchEvent(new window.PointerEvent('pointercancel', { ...pointerInit, clientY: clientY + 30 }))

      return {
        coachStep: game.ui.musicDial._coachStep,
        dragging: game.ui.musicDial.root.classList.contains('pill-dragging')
      }
    })
    expect(pillCancel.coachStep).toBe(1)
    expect(pillCancel.dragging).toBe(false)
    await pill.click()
    await expect(dial).toHaveClass(/open/)
    await expect(coach).toContainText('配乐指引 2/2')

    const before = await page.evaluate(() => window.__game.getBgmState().mode)
    const shell = dial.locator('.md-disc-shell')
    const box = await shell.boundingBox()
    expect(box).not.toBeNull()

    // Drag vertically near the spindle's right edge so the real pointer path
    // passes through window-level pointermove and pointerup listeners.
    const x = Math.max(1, Math.min(page.viewportSize().width - 10, box.x + box.width - 12))
    const y = box.y + box.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + 30, { steps: 4 })
    await page.mouse.up()

    await page.waitForFunction(previous => window.__game.getBgmState().mode !== previous, before)
    const afterDrag = await page.evaluate(() => ({
      mode: window.__game.getBgmState().mode,
      dragging: Boolean(window.__game.ui.musicDial._isWheelDragging),
      coachDone: window.localStorage.getItem('law_music_coach_done')
    }))
    expect(afterDrag.mode).not.toBe(before)
    expect(afterDrag.dragging).toBe(false)
    expect(afterDrag.coachDone).toBe('1')
    await expect(coach).toHaveCount(0)

    const afterCancel = await page.evaluate(() => {
      const game = window.__game
      const shell = document.querySelector('#music-dial .md-disc-shell')
      const rect = shell.getBoundingClientRect()
      const pointerId = 73
      const clientX = Math.min(window.innerWidth - 10, rect.right - 12)
      const clientY = rect.top + rect.height / 2
      const pointerInit = { bubbles: true, cancelable: true, pointerId, pointerType: 'mouse', button: 0 }

      shell.dispatchEvent(new window.PointerEvent('pointerdown', { ...pointerInit, clientX, clientY }))
      window.dispatchEvent(new window.PointerEvent('pointermove', { ...pointerInit, clientX, clientY: clientY + 30 }))
      window.dispatchEvent(new window.PointerEvent('pointercancel', { ...pointerInit, clientX, clientY: clientY + 30 }))

      return {
        mode: game.getBgmState().mode,
        dragging: Boolean(game.ui.musicDial._isWheelDragging),
        hasDragClass: game.ui.musicDial.root.classList.contains('is-dragging')
      }
    })
    expect(afterCancel.mode).toBe(afterDrag.mode)
    expect(afterCancel.dragging).toBe(false)
    expect(afterCancel.hasDragClass).toBe(false)

    await dial.locator('button[data-dial-act="collapse"]').click()
    await expect(dial).not.toHaveClass(/open/)
    await expect(pill).toHaveAttribute('aria-expanded', 'false')
    await pill.click()
    await expect(dial).toHaveClass(/open/)
    await expect(pill).toHaveAttribute('aria-expanded', 'true')
  })
})
