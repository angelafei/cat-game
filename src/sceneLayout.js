// All room objects share this ground plane and horizontal origin.
export const RUG_TOP = 0.015
export const CAT_SCALE = 0.8
export const CAT_CENTER_Y = RUG_TOP + CAT_SCALE
export const SLEEP_CENTER_Y = RUG_TOP + 0.5836437344551086
export const CAMERA_HOME = [0, 2.7, 5.6]
export const CAMERA_TARGET = [0, 1.15, 0]
export const CAMERA_GROOM = [5.4, 2.7, -1.4832397]

// Match the fixed room photograph: orbit horizontally without tilting the floor.
export const CAMERA_POLAR = Math.atan2(5.6, 2.7 - 1.15)
