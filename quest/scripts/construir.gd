extends RefCounted
## La utilería en 3D: sacos de arena uno por uno, cajas, tambores, barreras, la columna caída,
## el auto quemado y los barriles. Todo con luz, para que tenga volumen visto con los dos ojos.
const Peligro := preload("res://constitucion/peligro.glb")
static var tela: ShaderMaterial
const Madera := preload("res://arte/texturas/madera.jpg")
const Chapa := preload("res://arte/texturas/chapa.jpg")
const Hormigon := preload("res://arte/texturas/hormigon.jpg")

static func mat(t: Texture2D, tinte := Color.WHITE, aspereza := 0.9, uv := Vector3.ONE) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_texture = t
	m.albedo_color = tinte
	m.roughness = aspereza
	m.uv1_scale = uv
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	return m

# ───────── un saco: una almohada achatada, con la panza hacia afuera ─────────
static var _saco: ArrayMesh
static func malla_saco() -> ArrayMesh:
	if _saco:
		return _saco
	var esfera := SphereMesh.new()
	esfera.radial_segments = 12
	esfera.rings = 6
	var a := esfera.get_mesh_arrays()
	var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
	var n: PackedVector3Array = a[Mesh.ARRAY_NORMAL]
	var uv: PackedVector2Array = a[Mesh.ARRAY_TEX_UV]
	var tam := Vector3(0.5, 0.17, 0.3)
	for i in v.size():
		var p := v[i] * 2.0  # la esfera de Godot tiene radio 0,5
		# Lona comprimida contra los sacos vecinos, con los extremos fruncidos.
		var q := Vector3(signf(p.x), signf(p.y), signf(p.z))
		for eje in 3:
			if absf(p[eje]) < 0.0001:
				p[eje] = 0
			else:
				p[eje] = q[eje] * pow(absf(p[eje]), 0.48)
		p.y *= 1.0 - 0.19 * pow(absf(p.x), 6)
		p.z *= 1.0 + 0.035 * cos(p.x * 14.0)
		# Mapear sobre la forma final para que la trama no converja en los polos.
		uv[i] = Vector2(0.5 + p.x * 0.48, 0.5 - p.y * (0.49 - 0.24 * absf(p.z)))
		v[i] = p * tam * 0.52
		n[i] = (Vector3(p.x ** 3, p.y ** 3, p.z ** 3) / tam).normalized()
	a[Mesh.ARRAY_TEX_UV] = uv
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_NORMAL] = n
	_saco = ArrayMesh.new()
	_saco.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return _saco

## Un muro de sacos de `ancho` × `alto`, con dos hileras de fondo y trabados como ladrillos.
## Los primeros sacos de la lista son los de abajo: así se puede "romper" mostrando menos.
static func muro_sacos(ancho: float, alto: float, piramide := false, semilla := 1) -> MultiMeshInstance3D:
	var r := RandomNumberGenerator.new()
	r.seed = semilla
	var filas := maxi(1, int(ceil((alto - 0.02) / 0.15)))
	var lista: Array[Transform3D] = []
	var fin_fila: Array = []
	for f in filas:
		var y := 0.085 + f * 0.15
		var ancho_f := ancho * (1.0 - (0.35 * f / filas if piramide else 0.0))
		var cuantos := maxi(1, int(round(ancho_f / 0.47)))
		for z in [0.0, -0.27]:
			for i in cuantos + (1 if f % 2 else 0):
				var x := -ancho_f / 2.0 + (i + (0.0 if f % 2 else 0.5)) * ancho_f / cuantos
				if absf(x) > ancho_f / 2.0 + 0.05:
					continue
				var b := Basis.from_euler(Vector3(r.randf_range(-0.05, 0.05), r.randf_range(-0.12, 0.12), r.randf_range(-0.06, 0.06)))
				b = b.scaled(Vector3(r.randf_range(0.97, 1.06), r.randf_range(0.97, 1.06), 1))
				lista.append(Transform3D(b, Vector3(x, y, z + r.randf_range(-0.02, 0.02))))
		fin_fila.append(lista.size())
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = malla_saco()
	mm.use_colors = true
	mm.instance_count = lista.size()
	for i in lista.size():
		mm.set_instance_transform(i, lista[i])
		var tono := r.randf_range(0.64, 1.0)
		mm.set_instance_color(i, Color(tono, tono, tono * r.randf_range(0.86, 1.0)))
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	if not tela:
		tela = ShaderMaterial.new()
		tela.shader = preload("res://constitucion/arpillera.gdshader")
		tela.set_shader_parameter("tejido", preload("res://arte/texturas/arpillera.jpg"))
	mi.material_override = tela
	mi.set_meta("fin_fila", fin_fila)
	return mi

static func _caja(padre: Node3D, tam: Vector3, pos: Vector3, m: Material, giro := 0.0) -> void:
	var mi := MeshInstance3D.new()
	var b := BoxMesh.new()
	b.size = tam
	mi.mesh = b
	mi.material_override = m
	mi.position = pos
	mi.rotation.y = giro
	padre.add_child(mi)

static func _cilindro(padre: Node3D, radio: float, alto: float, pos: Vector3, m: Material, acostado := false) -> void:
	var mi := MeshInstance3D.new()
	var c := CylinderMesh.new()
	c.top_radius = radio
	c.bottom_radius = radio
	c.height = alto
	c.radial_segments = 16
	mi.mesh = c
	mi.material_override = m
	mi.position = pos
	if acostado:
		mi.rotation.z = PI / 2
	padre.add_child(mi)

## Arma una cobertura del juego en 3D. El frente mira hacia vos.
static func cobertura(tipo: String, pos: Vector3, semilla := 1) -> Node3D:
	var n := Node3D.new()
	n.position = pos
	n.rotation.y = atan2(-pos.x, -pos.z)
	match tipo:
		"bolsas":
			n.add_child(muro_sacos(2.1, 0.97, true, semilla))
		"cajas":
			var m := ShaderMaterial.new()
			m.shader = preload("res://constitucion/cajon.gdshader")
			m.set_shader_parameter("tablas", Madera)
			_caja(n, Vector3(1.0, 1.08, 0.9), Vector3(-0.52, 0.54, 0), m, 0.05)
			_caja(n, Vector3(0.95, 0.8, 0.85), Vector3(0.5, 0.4, 0.05), m, -0.18)
			_caja(n, Vector3(0.55, 0.42, 0.5), Vector3(0.45, 1.01, 0.0), m, 0.3)
		"barrera":
			var m := mat(Hormigon, Color.WHITE, 0.95, Vector3(2, 0.5, 1))
			var franja := ShaderMaterial.new()
			franja.shader = preload("res://constitucion/barrera.gdshader")
			franja.set_shader_parameter("piedra", Hormigon)
			_caja(n, Vector3(2.1, 0.32, 0.62), Vector3(0, 0.16, 0), m)
			_caja(n, Vector3(2.1, 0.66, 0.3), Vector3(0, 0.62, 0), franja)
		"columna":
			var m := mat(Hormigon, Color(0.85, 0.82, 0.75), 0.9, Vector3(4, 1, 1))
			_cilindro(n, 0.46, 2.3, Vector3(-0.15, 0.46, 0), m, true)
			_cilindro(n, 0.42, 0.5, Vector3(1.15, 0.25, 0.25), m)
		"tambores":
			for i in 3:
				var m := mat(Chapa, [Color(0.54, 0.88, 0.74), Color(1, 0.66, 0.38), Color(0.63, 0.74, 0.86)][i], 0.62)
				_cilindro(n, 0.29, 0.9, Vector3(-0.62 + i * 0.62, 0.45, 0.05 * (i % 2)), m)
		"auto":
			var chapa := mat(Chapa, Color(0.42, 0.37, 0.35), 0.6)
			_caja(n, Vector3(4.1, 0.62, 1.7), Vector3(0, 0.5, 0), chapa)
			_caja(n, Vector3(2.0, 0.5, 1.5), Vector3(-0.2, 1.06, 0), chapa)
			var goma := mat(Chapa, Color(0.08, 0.08, 0.08), 1.0)
			for x in [-1.35, 1.35]:
				for z in [-0.8, 0.8]:
					var mi := MeshInstance3D.new()
					var c := CylinderMesh.new()
					c.top_radius = 0.33
					c.bottom_radius = 0.33
					c.height = 0.25
					mi.mesh = c
					mi.material_override = goma
					mi.position = Vector3(x, 0.33, z)
					mi.rotation.x = PI / 2
					n.add_child(mi)
		"explosivo":
			n.add_child(Peligro.instantiate())
	return n
