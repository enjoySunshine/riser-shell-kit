const Module = require("module")
const path = require("path")

const root = path.resolve(__dirname, "..")
const mapped = {
  "@jscad/modeling": path.join(root, "packages/modeling"),
  "@jscad/array-utils": path.join(root, "packages/utils/array-utils"),
  "@jscad/io-utils": path.join(root, "packages/io/io-utils"),
  "saxes": path.join(root, "script/node_modules/saxes")
}
const resolveFilename = Module._resolveFilename
Module._resolveFilename = function (request, parent, isMain, options) {
  if (Object.prototype.hasOwnProperty.call(mapped, request)) {
    return resolveFilename.call(this, mapped[request], parent, isMain, options)
  }
  return resolveFilename.call(this, request, parent, isMain, options)
}

const deserialize = require("../packages/io/x3d-deserializer").deserialize
const modeling = require("../packages/modeling")
const volume = modeling.measurements.measureVolume
const area = modeling.measurements.measureArea
const box = modeling.measurements.measureBoundingBox

const scene = (body) => `<?xml version="1.0" encoding="UTF-8"?>\n<X3D><Scene>\n${body}\n</Scene></X3D>\n`

const cone = (extra) => `<Shape><Cone bottomRadius="1" height="2" subdivision="16"${extra}/></Shape>`
const cyl = (extra) => `<Shape><Cylinder radius="1" height="2" subdivision="16"${extra}/></Shape>`

const cases = [
  ["整锥", scene(cone(""))],
  ["无底", scene(cone(' bottom="false"'))],
  ["只底", scene(cone(' side="false"'))],
  ["整柱", scene(cyl(""))],
  ["无盖", scene(cyl(' top="false" bottom="false"'))],
  ["只盖", scene(cyl(' side="false"'))]
]

for (const [name, src] of cases) {
  const list = [].concat(deserialize({ output: "geometry" }, src)).flat().filter((g) => g)
  for (const geometry of list) {
    console.log(name, volume(geometry), area(geometry), JSON.stringify(box(geometry)))
  }
}
