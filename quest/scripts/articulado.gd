extends MultiMeshInstance3D
## Piezas articuladas en un único lote por figura. Eje longitudinal local Y.
static var pieza: ArrayMesh
static var material: StandardMaterial3D
var cursor := 0
const CARBON := Color("#252c34")
const CUERO := Color("#48514d")
const TELA := Color("#717359")
const HEBILLA := Color("#bca77e")
const METAL := Color("#424957")

func _init() -> void:
	if not pieza:
		var cilindro := CylinderMesh.new()
		cilindro.radial_segments = 8
		cilindro.rings = 0
		cilindro.height = 1
		cilindro.top_radius = 0.46
		cilindro.bottom_radius = 0.5
		var a := cilindro.get_mesh_arrays()
		var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
		for i in v.size():
			for k in [0,2]:
				var valor := v[i][k]
				v[i][k] = signf(valor) * pow(absf(valor) * 2, 0.56) * 0.5
		a[Mesh.ARRAY_VERTEX] = v
		pieza = ArrayMesh.new()
		pieza.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
		material = StandardMaterial3D.new()
		material.vertex_color_use_as_albedo = true
		material.roughness = 0.84
		material.shading_mode = BaseMaterial3D.SHADING_MODE_PER_VERTEX
		material.emission_enabled = true
		material.emission = Color(0.065,0.073,0.084)
		material.diffuse_mode = BaseMaterial3D.DIFFUSE_LAMBERT_WRAP
	material_override = material
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.use_colors = true
	multimesh.mesh = pieza
	multimesh.instance_count = 64
	multimesh.visible_instance_count = 0

func parte(p: Vector3, tam: Vector3, color: Color, base := Basis.IDENTITY) -> void:
	multimesh.set_instance_transform(cursor, Transform3D(base * Basis.from_scale(tam), p))
	multimesh.set_instance_color(cursor, color)
	cursor += 1

func unir(a: Vector3, b: Vector3, ancho: float, color: Color, fondo := 1.0) -> void:
	var eje := b - a
	if eje.length_squared() < 0.0000001:
		return
	var base := Basis(Quaternion(Vector3.UP, eje.normalized()))
	parte((a + b) * 0.5, Vector3(ancho, eje.length() + ancho * 0.19, ancho * fondo), color, base)

func terminar() -> void:
	multimesh.visible_instance_count = cursor
	cursor = 0
