import { describe, expect, it } from 'vitest'
import { placeTooltip } from './position'

const bubble = { width: 100, height: 40 }
const viewport = { width: 1000, height: 800 }

describe('position branches', () => {
  it('accepts a numeric viewport and keeps a side placement unclamped', () => {
    const placed = placeTooltip({
      top: 200,
      bottom: 240,
      left: 400,
      right: 440,
      width: 40,
      height: 40,
    }, bubble, 1000, 'left')
    expect(placed.placement).toBe('left')
    expect(placed.left).toBe(290)
    expect(placed.top).toBe(200)
  })

  it('keeps the preferred placement when neither side fits', () => {
    const placed = placeTooltip({
      top: 10,
      bottom: 30,
      left: 400,
      right: 500,
      width: 100,
      height: 20,
    }, {
      width: 100,
      height: 100,
    }, {
      width: 1000,
      height: 80,
    }, 'top')
    expect(placed.placement).toBe('top')
  })

  it('aligns top and side placements to the end edges', () => {
    const topRight = placeTooltip({
      top: 200,
      bottom: 220,
      left: 300,
      right: 340,
      width: 40,
      height: 20,
    }, bubble, viewport, 'topRight')
    expect(topRight.placement).toBe('topRight')
    expect(topRight.left).toBe(240)

    const sideRect = {
      top: 150,
      bottom: 210,
      left: 400,
      right: 440,
      width: 40,
      height: 60,
    }
    const leftTop = placeTooltip(sideRect, bubble, viewport, 'leftTop')
    expect(leftTop.top).toBe(150)
    const leftBottom = placeTooltip(sideRect, bubble, viewport, 'leftBottom')
    expect(leftBottom.top).toBe(170)
    const rightBottom = placeTooltip(sideRect, bubble, viewport, 'rightBottom')
    expect(rightBottom.placement).toBe('rightBottom')
    expect(rightBottom.top).toBe(170)
  })
})
