extends MultiMeshInstance3D
## Astillas, polvo grueso y chispas. Límite fijo incluso con disparos de escopeta.
const MAXIMO := 64
var trozos: Array[Dictionary] = []
var ultimo := -1.0

func _ready() -> void:
	var cubo := BoxMesh.new()
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	cubo.material = mat
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.use_colors = true
	multimesh.mesh = cubo
	multimesh.instance_count = MAXIMO
	multimesh.visible_instance_count = 0
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

func emitir(p: Vector3, tipo: String, grande := false) -> void:
	var ahora := Time.get_ticks_msec() * 0.001
	if not grande and ahora - ultimo < 0.045:
		return
	ultimo = ahora
	var chispa := tipo in ["auto","tambores","barril"]
	var tono := Color("#ffbe43") if chispa else Color("#be9158") if tipo in ["cajas","bolsas","sacos"] else Color("#a1988b")
	for i in (19 if grande else 6):
		if trozos.size() >= MAXIMO:
			break
		var v := Vector3(randf_range(-1.7,1.7),randf_range(0.25,2.75),randf_range(0.3,1.9))
		var ancho := randf_range(0.008,0.018) * (2.2 if grande else 1.0)
		trozos.append({"p":p,"v":v*(1.65 if grande else 1.0),"t":0.0,"vida":randf_range(0.23,0.56),
			"c":tono.lerp(Color.WHITE,randf_range(0,0.38)), "tam":Vector3(ancho,ancho*(5 if chispa else 1.7),ancho)})

func _process(dt: float) -> void:
	if trozos.is_empty():
		return
	for i in range(trozos.size()-1,-1,-1):
		var d := trozos[i]
		d.t += dt
		d.v.y -= dt * 9.8
		d.p += d.v * dt
		if d.t > d.vida or d.p.y < 0:
			trozos.remove_at(i)
	for i in trozos.size():
		var d := trozos[i]
		var base := Basis(Quaternion(Vector3.UP, d.v.normalized())) * Basis.from_scale(d.tam * (1.0 - d.t/d.vida))
		multimesh.set_instance_transform(i,Transform3D(base,d.p))
		multimesh.set_instance_color(i,d.c)
	multimesh.visible_instance_count = trozos.size()
