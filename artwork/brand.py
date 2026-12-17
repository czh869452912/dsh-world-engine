"""The same two polygons drive the vector, Blender mark and cover."""

from pathlib import Path
from xml.etree import ElementTree as ET

SVG = Path(__file__).resolve().parents[1] / "docs/overview/images/logo.svg"


def portable_layout(bpy):
    # Factory workspaces remember the local Documents folder even without linked assets.
    for screen in bpy.data.screens:
        for area in screen.areas:
            for space in area.spaces:
                if space.type == "FILE_BROWSER" and space.params:
                    space.params.directory = b" " * 512
                    space.params.directory = b"//"
            if area.type == "VIEW_3D":
                area.spaces.active.region_3d.view_perspective = "CAMERA"
                area.spaces.active.overlay.show_overlays = False
                area.spaces.active.shading.color_type = "MATERIAL"


def paths():
    for polygon in ET.parse(SVG).iter("{http://www.w3.org/2000/svg}polygon"):
        yield [
            tuple(map(float, p.split(","))) for p in polygon.attrib["points"].split()
        ]


def build_logo():
    import bpy

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = "World Engine · Mark"
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 12
    scene.render.resolution_x = scene.render.resolution_y = 1024
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.filepath = "//build/logo.png"
    scene.view_settings.view_transform = "Standard"
    camera = bpy.data.cameras.new("Square logo")
    camera.type = "ORTHO"
    camera.ortho_scale = 1024 / 36
    scene.camera = bpy.data.objects.new("Camera", camera)
    scene.collection.objects.link(scene.camera)
    scene.camera.location.z = 36
    m = bpy.data.materials.new("Signal orange")
    m.use_nodes = True
    m.diffuse_color = (1, 0.13843, 0.02624, 1)
    m.node_tree.nodes.clear()
    light = m.node_tree.nodes.new("ShaderNodeEmission")
    light.inputs["Color"].default_value = m.diffuse_color
    output = m.node_tree.nodes.new("ShaderNodeOutputMaterial")
    m.node_tree.links.new(light.outputs[0], output.inputs[0])
    for name, poly in zip(["Main stroke", "Branch"], paths(), strict=True):
        curve = bpy.data.curves.new(name, "CURVE")
        curve.dimensions = "2D"
        curve.fill_mode = "BOTH"
        curve.extrude = 0.26
        spline = curve.splines.new("POLY")
        spline.points.add(len(poly) - 1)
        spline.use_cyclic_u = True
        for point, (x, y) in zip(spline.points, poly):
            point.co = (x - 11.5, 8 - y, 0, 1)
        curve.materials.append(m)
        scene.collection.objects.link(bpy.data.objects.new(name, curve))
    portable_layout(bpy)
    target = Path(__file__).resolve().parent / "build"
    target.mkdir(exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(target / "logo.blend"), compress=True)
    scene.render.filepath = str(target / "logo.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    build_logo()
