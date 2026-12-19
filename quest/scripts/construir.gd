extends RefCounted
## La utilería en 3D: sacos de arena uno por uno, cajas, tambores, barreras, la columna caída,
## el auto quemado y los barriles. Todo con luz, para que tenga volumen visto con los dos ojos.
## Las texturas se generan acá: no hacen falta archivos.

static var _cache := {}

static func _ruido(nombre: String, tam: int, pintar: Callable) -> Texture2D:
	if not _cache.has(nombre):
		var im := Image.create(tam, tam, true, Image.FORMAT_RGB8)
		var r := RandomNumberGenerator.new()
		r.seed = hash(nombre)
		pintar.call(im, r, tam)
		im.generate_mipmaps()
		_cache[nombre] = ImageTexture.create_from_image(im)
	return _cache[nombre]

static func arpillera() -> Texture2D:
	return _ruido("arpillera", 128, func(im: Image, r: RandomNumberGenerator, n: int):
		for y in n:
			for x in n:
				var trama := 0.08 * (float((x / 2) % 2) + float((y / 2) % 2))  # el tejido
				var v := 0.55 + trama + r.randf_range(-0.1, 0.1)
				im.set_pixel(x, y, Color(0.6, 0.48, 0.32) * v))

static func madera() -> Texture2D:
	return _ruido("madera", 128, func(im: Image, r: RandomNumberGenerator, n: int):
		for y in n:
			var tabla := y / 21
			var tono := 0.75 + 0.25 * sin(tabla * 2.3)
			for x in n:
				var veta := 0.85 + 0.15 * sin(x * 0.35 + sin(y * 0.2) * 3.0 + tabla)
				var junta := 0.35 if y % 21 == 0 or x < 6 or x > n - 7 else 1.0
				im.set_pixel(x, y, Color(0.5, 0.33, 0.18) * tono * veta * junta * r.randf_range(0.92, 1.05)))

static func hormigon() -> Texture2D:  # con la franja roja y blanca de las barreras
	return _ruido("hormigon", 128, func(im: Image, r: RandomNumberGenerator, n: int):
		for y in n:
			for x in n:
				var c := Color(0.62, 0.6, 0.56) * r.randf_range(0.82, 1.05)
				if y > n * 0.55 and y < n * 0.75:
					c = (Color(0.75, 0.12, 0.08) if ((x + y) / 16) % 2 == 0 else Color(0.85, 0.82, 0.75)) * r.randf_range(0.8, 1.0)
				if r.randf() < 0.03:
					c *= 0.4  # descascarado
				im.set_pixel(x, y, c))

static func oxido(base: Color, franja := false) -> Texture2D:
	return _ruido("oxido%s%s" % [base.to_html(), franja], 128, func(im: Image, r: RandomNumberGenerator, n: int):
		for y in n:
			for x in n:
				var c := base * r.randf_range(0.8, 1.05)
				if r.randf() < 0.06:
					c = c.lerp(Color(0.35, 0.18, 0.08), 0.6)
				if franja and y > n * 0.42 and y < n * 0.58:
					c = Color(0.9, 0.75, 0.1) if (x / 12) % 2 == 0 else Color(0.08, 0.08, 0.08)
				if y % 32 < 2:
					c *= 0.55  # los aros
				im.set_pixel(x, y, c))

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
	esfera.radial_segments = 14
	esfera.rings = 7
	var a := esfera.get_mesh_arrays()
	var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
	var n: PackedVector3Array = a[Mesh.ARRAY_NORMAL]
	var tam := Vector3(0.5, 0.17, 0.3)
	for i in v.size():
		var p := v[i] * 2.0  # la esfera de Godot tiene radio 0,5
		p.y = signf(p.y) * pow(absf(p.y), 0.75)  # arriba y abajo más planos, como un saco lleno
		p.x *= 1.0 - 0.18 * p.y * p.y
		v[i] = p * tam * 0.5
		n[i] = (n[i] / tam).normalized()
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
				b = b.scaled(Vector3(r.randf_range(0.92, 1.08), r.randf_range(0.9, 1.1), 1))
				lista.append(Transform3D(b, Vector3(x, y, z + r.randf_range(-0.02, 0.02))))
		fin_fila.append(lista.size())
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = malla_saco()
	mm.instance_count = lista.size()
	for i in lista.size():
		mm.set_instance_transform(i, lista[i])
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	mi.material_override = mat(arpillera(), Color(1, 0.95, 0.88), 1.0, Vector3(2, 2, 1))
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
			var m := mat(madera())
			_caja(n, Vector3(1.0, 1.08, 0.9), Vector3(-0.52, 0.54, 0), m, 0.05)
			_caja(n, Vector3(0.95, 0.8, 0.85), Vector3(0.5, 0.4, 0.05), m, -0.18)
			_caja(n, Vector3(0.55, 0.42, 0.5), Vector3(0.45, 1.01, 0.0), m, 0.3)
		"barrera":
			var m := mat(hormigon(), Color(0.6, 0.6, 0.62), 0.95, Vector3(3, 1, 1))
			_caja(n, Vector3(2.1, 0.32, 0.62), Vector3(0, 0.16, 0), m)
			_caja(n, Vector3(2.1, 0.66, 0.3), Vector3(0, 0.62, 0), m)
		"columna":
			var m := mat(hormigon(), Color(0.85, 0.82, 0.75), 0.9, Vector3(4, 1, 1))
			_cilindro(n, 0.46, 2.3, Vector3(-0.15, 0.46, 0), m, true)
			_cilindro(n, 0.42, 0.5, Vector3(1.15, 0.25, 0.25), m)
		"tambores":
			for i in 3:
				var m := mat(oxido([Color(0.25, 0.4, 0.3), Color(0.55, 0.3, 0.15), Color(0.3, 0.35, 0.4)][i]), Color.WHITE, 0.7)
				_cilindro(n, 0.29, 0.9, Vector3(-0.62 + i * 0.62, 0.45, 0.05 * (i % 2)), m)
		"auto":
			var chapa := mat(oxido(Color(0.18, 0.16, 0.15)), Color.WHITE, 0.6)
			_caja(n, Vector3(4.1, 0.62, 1.7), Vector3(0, 0.5, 0), chapa)
			_caja(n, Vector3(2.0, 0.5, 1.5), Vector3(-0.2, 1.06, 0), chapa)
			var goma := mat(oxido(Color(0.05, 0.05, 0.05)), Color.WHITE, 1.0)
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
			_cilindro(n, 0.28, 0.9, Vector3(0, 0.45, 0), mat(oxido(Color(0.7, 0.12, 0.08), true), Color.WHITE, 0.6))
	return n
