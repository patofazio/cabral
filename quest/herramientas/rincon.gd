extends SceneTree
## Arma escenas/rincon.tscn: un rincón de Plaza Constitución para probar luz horneada.
## Con "-- --plaza" arma escenas/plaza.tscn, el escenario del juego: sin sacos ni utilería en la calle,
## porque las coberturas, los barriles y tus sacos los pone principal.gd (se rompen).
## Todo lo estático se agrupa por material en pocas mallas con UV2 para el lightmap.
## Uso (desde quest/):
##   Godot --headless --path . --script herramientas/rincon.gd
## y después hornear la luz con el editor:
##   HORNEAR=res://escenas/rincon.tscn Godot --editor --path .
##   Godot --headless --path . --script herramientas/rincon.gd -- --plaza
##   HORNEAR=res://escenas/plaza.tscn Godot --editor --path .

var plaza := "--plaza" in OS.get_cmdline_user_args()
const SODIO := Color(1.0, 0.58, 0.26)
const CALIDA := Color(1.0, 0.74, 0.45)

var raiz := Node3D.new()
var grupos := {}
var mats := {}
var azar := RandomNumberGenerator.new()

func _init() -> void:
	azar.seed = 1910
	raiz.name = "Plaza" if plaza else "Rincon"
	if not plaza:
		raiz.set_script(load("res://scripts/rincon.gd"))
	_materiales()
	_calle()
	if not plaza:
		_sacos()
	_edificio(-1)
	_edificio(1)
	_horizonte()
	_estacion()
	for f in [Vector3(-9.6, 0.15, -5), Vector3(9.6, 0.15, -11), Vector3(-9.6, 0.15, -18), Vector3(9.6, 0.15, -25)]:
		_farol(f)
	if plaza:
		# faroles a tus costados, para que tus sacos, tus manos y la pistola no queden a oscuras
		_farol(Vector3(-9.6, 0.15, 2.0))
		_farol(Vector3(9.6, 0.15, 3.5))
		var atras := OmniLight3D.new()
		atras.name = "Atras"
		atras.position = Vector3(0, 4.0, 3.5)
		_luz(atras, SODIO, 1.6, 9.0)
	_utileria()
	print("RINCON geometría lista: ", grupos.size(), " grupos")
	_volcar()
	_luces()
	var ps := PackedScene.new()
	ps.pack(raiz)
	var err := ResourceSaver.save(ps, "res://escenas/plaza.tscn" if plaza else "res://escenas/rincon.tscn")
	print("RINCON ", "OK" if err == OK else "ERROR %d" % err, " · mallas: ", grupos.size())
	quit()

# ───────── materiales: una sola paleta para todo ─────────
func _mat(nombre: String, color: Color, textura := "", escala := 1.0, rugosidad := 0.85) -> void:
	var m := StandardMaterial3D.new()
	m.albedo_color = color
	m.roughness = rugosidad
	if textura != "":
		m.albedo_texture = load("res://arte/texturas/%s.jpg" % textura)
		m.uv1_scale = Vector3(escala, escala, escala)
		m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	mats[nombre] = m

func _brilla(nombre: String, color: Color, energia: float) -> void:
	var m := StandardMaterial3D.new()
	m.albedo_color = color * 0.2
	m.emission_enabled = true
	m.emission = color
	m.emission_energy_multiplier = energia
	mats[nombre] = m

func _materiales() -> void:
	_mat("asfalto", Color(0.42, 0.42, 0.46), "asfalto", 0.22, 0.75)
	_mat("vereda", Color(0.62, 0.6, 0.57), "baldosas", 0.5)
	_mat("cordon", Color(0.55, 0.54, 0.52), "hormigon", 0.6)
	_mat("pintura", Color(0.72, 0.72, 0.68), "", 1.0, 0.7)
	_mat("revoque", Color(0.6, 0.53, 0.45), "hormigon", 0.18)
	_mat("revoque_claro", Color(0.7, 0.65, 0.57), "hormigon", 0.3)
	_mat("zocalo", Color(0.3, 0.28, 0.27), "hormigon", 0.4)
	_mat("piedra", Color(0.76, 0.72, 0.64), "hormigon", 0.2)
	_mat("piedra_clara", Color(0.86, 0.82, 0.74), "hormigon", 0.3)
	_mat("pizarra", Color(0.16, 0.21, 0.29), "", 1.0, 0.55)
	_mat("hierro", Color(0.08, 0.085, 0.095), "", 1.0, 0.5)
	_mat("vidrio_oscuro", Color(0.04, 0.05, 0.07), "", 1.0, 0.15)
	_mat("lejos", Color(0.07, 0.075, 0.09), "", 1.0, 0.9)
	_mat("saco", Color(0.64, 0.56, 0.42), "arpillera", 1.6)
	_mat("madera", Color(0.55, 0.42, 0.3), "madera", 1.2)
	_mat("hormigon", Color(0.62, 0.61, 0.58), "hormigon", 0.7)
	_mat("rojo", Color(0.62, 0.08, 0.06), "", 1.0, 0.6)
	_mat("blanco", Color(0.85, 0.85, 0.82), "", 1.0, 0.6)
	_mat("barril", Color(0.5, 0.12, 0.06), "chapa", 0.8, 0.55)
	_mat("toldo", Color(0.38, 0.07, 0.07), "", 1.0, 0.9)
	_mat("kiosco", Color(0.1, 0.27, 0.19), "chapa", 0.7, 0.6)
	_mat("auto", Color(0.12, 0.2, 0.34), "", 1.0, 0.35)
	_mat("goma", Color(0.03, 0.03, 0.03), "", 1.0, 0.9)
	_brilla("foco", SODIO, 4.0)
	_brilla("vidrio_local", CALIDA, 0.8)
	_brilla("ventana_luz", Color(1.0, 0.7, 0.42), 0.7)
	_brilla("ventana_fria", Color(0.55, 0.7, 1.0), 0.5)
	_brilla("ventana_estacion", Color(1.0, 0.8, 0.52), 0.7)
	_brilla("vidriera", Color(1.0, 0.8, 0.5), 0.85)
	_brilla("hall", Color(1.0, 0.82, 0.58), 0.9)
	_brilla("reloj", Color(1.0, 0.96, 0.86), 1.6)

# ───────── geometría ─────────
func _st(mat: String, texel: float, suave := false) -> SurfaceTool:
	var clave := "%s_%d" % [mat, int(texel * 1000)]
	if not grupos.has(clave):
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		grupos[clave] = {"st": st, "mat": mat, "texel": texel, "suave": suave}
	return grupos[clave].st

# Godot toma como cara de frente la que tiene los vértices en sentido horario.
func _tri(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, n: Vector3) -> void:
	if (b - a).cross(c - a).dot(n) > 0:
		var t := b
		b = c
		c = t
	var eje := n.abs()
	for p in [a, b, c]:
		var uv: Vector2
		if eje.x >= eje.y and eje.x >= eje.z:
			uv = Vector2(p.z, -p.y)
		elif eje.y >= eje.z:
			uv = Vector2(p.x, p.z)
		else:
			uv = Vector2(p.x, -p.y)
		st.set_normal(n)
		st.set_uv(uv)
		st.add_vertex(p)

func _quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, n: Vector3) -> void:
	_tri(st, a, b, c, n)
	_tri(st, a, c, d, n)

func caja_xf(mat: String, xf: Transform3D, tam: Vector3, texel := 0.1) -> void:
	var st := _st(mat, texel)
	var h := tam / 2
	for eje in 3:
		for signo in [-1.0, 1.0]:
			var n := Vector3.ZERO
			n[eje] = signo
			var u := Vector3.ZERO
			u[(eje + 1) % 3] = 1
			var v := Vector3.ZERO
			v[(eje + 2) % 3] = 1
			var c := n * h[eje]
			var hu := u * h[(eje + 1) % 3]
			var hv := v * h[(eje + 2) % 3]
			_quad(st, xf * (c - hu - hv), xf * (c + hu - hv), xf * (c + hu + hv), xf * (c - hu + hv), (xf.basis * n).normalized())

func caja(mat: String, centro: Vector3, tam: Vector3, giro_y := 0.0, texel := 0.1) -> void:
	caja_xf(mat, Transform3D(Basis(Vector3.UP, giro_y), centro), tam, texel)

func prim(mat: String, malla: PrimitiveMesh, xf: Transform3D, texel := 0.1, suave := false) -> void:
	_st(mat, texel, suave).append_from(malla, 0, xf)

func cilindro(mat: String, base: Vector3, radio: float, alto: float, texel := 0.08, lados := 10, arriba := -1.0) -> void:
	var m := CylinderMesh.new()
	m.bottom_radius = radio
	m.top_radius = radio if arriba < 0 else arriba
	m.height = alto
	m.radial_segments = lados
	m.rings = 1
	prim(mat, m, Transform3D(Basis(), base + Vector3(0, alto / 2, 0)), texel)

func _volcar() -> void:
	for clave in grupos:
		var g: Dictionary = grupos[clave]
		var st: SurfaceTool = g.st
		st.index()
		if g.suave:
			st.generate_normals()
		var am := st.commit()
		var t0 := Time.get_ticks_msec()
		var err := am.lightmap_unwrap(Transform3D.IDENTITY, g.texel)
		print("RINCON uv2 %s: %d vértices, %d ms" % [clave, am.surface_get_array_len(0), Time.get_ticks_msec() - t0])
		if err != OK:
			push_error("No se pudo desplegar UV2 de %s" % clave)
		am.surface_set_material(0, mats[g.mat])
		var mi := MeshInstance3D.new()
		mi.name = clave
		mi.mesh = am
		poner(mi)

func poner(n: Node) -> Node:
	raiz.add_child(n)
	n.owner = raiz
	return n

# ───────── la calle ─────────
func _calle() -> void:
	caja("asfalto", Vector3(0, -0.05, -11.5), Vector3(18, 0.1, 35), 0, 0.12)
	for s in [-1, 1]:
		caja("vereda", Vector3(s * 11.5, 0.075, -11.5), Vector3(5, 0.15, 35), 0, 0.12)
		caja("cordon", Vector3(s * 9.04, 0.08, -11.5), Vector3(0.16, 0.16, 35), 0, 0.08)
	caja("vereda", Vector3(0, 0.075, -33), Vector3(48, 0.15, 8), 0, 0.15)
	caja("cordon", Vector3(0, 0.08, -29.04), Vector3(18, 0.16, 0.16), 0, 0.08)
	for k in 8:
		caja("pintura", Vector3(-6.3 + k * 1.8, 0.003, -26.5), Vector3(0.9, 0.006, 3.0), 0, 0.12)
	for k in 6:
		caja("pintura", Vector3(0, 0.003, -3.0 - k * 3.6), Vector3(0.14, 0.006, 1.8), 0, 0.12)

func _sacos() -> void:
	var capsula := CapsuleMesh.new()
	capsula.radius = 0.5
	capsula.height = 2.0
	capsula.radial_segments = 12
	capsula.rings = 3
	# un parapeto a la altura del pecho, con dos alas que vuelven hacia vos
	var tramos := [[Vector3(0, 0, -0.62), 0.0, 7], [Vector3(-2.25, 0, -0.25), 1.05, 2], [Vector3(2.25, 0, -0.25), -1.05, 2]]
	for t in tramos:
		var giro := Basis(Vector3.UP, t[1])
		for fila in 8:
			var cantidad: int = t[2] - fila % 2
			for i in cantidad:
				var x := (i - (cantidad - 1) / 2.0) * 0.6 + azar.randf_range(-0.03, 0.03)
				var r := Basis.from_euler(Vector3(azar.randf_range(-0.05, 0.05), azar.randf_range(-0.09, 0.09), PI / 2 + azar.randf_range(-0.04, 0.04)))
				var b := giro * Basis.from_scale(Vector3(0.3, 0.16, 0.33)) * r
				var p: Vector3 = t[0] + giro * Vector3(x, 0.08 + fila * 0.145, azar.randf_range(-0.02, 0.02))
				prim("saco", capsula, Transform3D(b, p), 0.035, true)

func _edificio(lado: int) -> void:
	var fx := lado * 14.0
	var n := -lado
	caja("revoque", Vector3(lado * 18, 7.5, -11), Vector3(8, 15, 26), 0, 0.2)
	caja("zocalo", Vector3(fx + n * 0.04, 0.75, -11), Vector3(0.1, 1.2, 26), 0, 0.12)
	for y in [4.0, 7.0, 10.0]:
		caja("revoque_claro", Vector3(fx + n * 0.1, y, -11), Vector3(0.2, 0.2, 26), 0, 0.12)
	caja("revoque_claro", Vector3(fx + n * 0.25, 14.75, -11), Vector3(0.5, 0.5, 26.3), 0, 0.12)
	# local comercial con vidriera encendida
	var zl := -9.5 if lado < 0 else -15.0
	caja("vidrio_local", Vector3(fx + n * 0.03, 1.95, zl), Vector3(0.06, 2.5, 5), 0, 0.1)
	caja("hierro", Vector3(fx + n * 0.08, 3.25, zl), Vector3(0.1, 0.12, 5.2), 0, 0.06)
	for dz in [-2.55, 0.0, 2.55]:
		caja("hierro", Vector3(fx + n * 0.08, 1.95, zl + dz), Vector3(0.1, 2.6, 0.09), 0, 0.06)
	caja("toldo", Vector3(fx + n * 0.85, 3.6, zl), Vector3(1.7, 0.07, 5.4), 0, 0.08)
	caja("toldo", Vector3(fx + n * 1.68, 3.42, zl), Vector3(0.04, 0.32, 5.4), 0, 0.08)
	for dz in [-4.0, 4.0]:
		caja("vidrio_oscuro", Vector3(fx + n * 0.03, 1.35, zl + dz), Vector3(0.06, 2.4, 1.2), 0, 0.1)
	var luz := OmniLight3D.new()
	luz.name = "Vidriera"
	luz.position = Vector3(fx + n * 1.2, 2.3, zl)
	_luz(luz, CALIDA, 1.6, 7.5)
	# pisos con ventanas, alféizares y balcones
	for piso in 3:
		var y := 5.5 + piso * 3.0
		for k in 8:
			var z := 0.5 - k * 3.1
			var sorteo := azar.randf()
			var mat := "ventana_luz" if sorteo < 0.3 else ("ventana_fria" if sorteo < 0.38 else "vidrio_oscuro")
			caja(mat, Vector3(fx + n * 0.02, y, z), Vector3(0.05, 1.8, 1.1), 0, 0.1)
			caja("revoque_claro", Vector3(fx + n * 0.08, y + 1.0, z), Vector3(0.16, 0.14, 1.4), 0, 0.1)
			if azar.randf() < 0.45:
				caja("revoque_claro", Vector3(fx + n * 0.45, y - 0.98, z), Vector3(0.9, 0.12, 1.7), 0, 0.08)
				caja("hierro", Vector3(fx + n * 0.87, y - 0.12, z), Vector3(0.04, 0.04, 1.7), 0, 0.05)
				for b in 7:
					caja("hierro", Vector3(fx + n * 0.87, y - 0.52, z - 0.8 + b * 0.266), Vector3(0.025, 0.8, 0.025), 0, 0.05)
			else:
				caja("revoque_claro", Vector3(fx + n * 0.08, y - 0.98, z), Vector3(0.18, 0.1, 1.3), 0, 0.1)

func _horizonte() -> void:
	for s in [-1, 1]:
		for k in 5:
			var alto := azar.randf_range(18, 34)
			var z := -2.0 - k * 9.0
			var x: float = s * azar.randf_range(27, 34)
			caja("lejos", Vector3(x, alto / 2, z), Vector3(9, alto, 8), 0, 0.6)
			for w in 6:
				if azar.randf() < 0.5:
					caja("ventana_luz", Vector3(x - s * 4.52, azar.randf_range(16, alto - 1), z + azar.randf_range(-3, 3)), Vector3(0.05, 1.2, 0.9), 0, 0.3)

# ───────── la estación, en volúmenes simples ─────────
func _estacion() -> void:
	var zf := -30.0
	var hondo := 6.0
	for s in [-1, 1]:
		caja("piedra", Vector3(s * 14.75, 6, zf - hondo / 2), Vector3(14.5, 12, hondo), 0, 0.2)
		for k in 5:
			caja("piedra_clara", Vector3(s * (9.0 + k * 2.9), 5.6, zf + 0.15), Vector3(0.6, 11.2, 0.3), 0, 0.12)
		for k in 4:
			var x: float = s * (10.45 + k * 2.9)
			caja("ventana_estacion", Vector3(x, 3.0, zf + 0.02), Vector3(1.5, 3.2, 0.05), 0, 0.12)
			caja("ventana_estacion", Vector3(x, 8.0, zf + 0.02), Vector3(1.4, 2.6, 0.05), 0, 0.12)
			caja("piedra_clara", Vector3(x, 9.55, zf + 0.12), Vector3(1.9, 0.28, 0.25), 0, 0.1)
			caja("piedra_clara", Vector3(x, 4.85, zf + 0.12), Vector3(1.9, 0.28, 0.25), 0, 0.1)
		# torre con cúpula de pizarra
		var tx: float = s * 19.5
		caja("piedra", Vector3(tx, 8.5, zf - 2.5), Vector3(6, 17, 6.5), 0, 0.2)
		caja("piedra_clara", Vector3(tx, 17.2, zf - 2.5), Vector3(6.7, 0.5, 7.2), 0, 0.12)
		caja("piedra_clara", Vector3(tx, 12.3, zf - 2.5), Vector3(6.4, 0.35, 6.9), 0, 0.12)
		var domo := SphereMesh.new()
		domo.radius = 2.9
		domo.height = 2.9
		domo.is_hemisphere = true
		domo.radial_segments = 16
		domo.rings = 6
		prim("pizarra", domo, Transform3D(Basis.from_scale(Vector3(1, 1.4, 1)), Vector3(tx, 17.45, zf - 2.5)), 0.15, true)
		cilindro("pizarra", Vector3(tx, 21.4, zf - 2.5), 0.45, 1.1, 0.08, 8)
		cilindro("hierro", Vector3(tx, 22.5, zf - 2.5), 0.25, 1.2, 0.06, 8, 0.0)
		for y in [4.0, 9.0, 14.5]:
			caja("ventana_estacion", Vector3(tx, y, zf + 0.77), Vector3(1.6, 2.4, 0.05), 0, 0.12)
	# ático sobre el arco y cornisa corrida
	caja("piedra", Vector3(0, 13.25, zf - hondo / 2), Vector3(15, 3.5, hondo), 0, 0.2)
	caja("piedra_clara", Vector3(0, 15.2, zf + 0.1), Vector3(15.4, 0.4, 0.7), 0, 0.12)
	caja("piedra_clara", Vector3(0, 12.1, zf + 0.25), Vector3(44.4, 0.4, 0.5), 0, 0.12)
	for s in [-1, 1]:
		caja("piedra", Vector3(s * 7.0, 5.75, zf - 0.5), Vector3(1.0, 11.5, 1.0), 0, 0.12)
		caja("piedra", Vector3(s * 6.4, 2.5, zf - 3.0), Vector3(0.2, 5.0, 5.0), 0, 0.15)
	caja("piedra", Vector3(0, 5.1, zf - 3.2), Vector3(12.6, 0.2, 4.8), 0, 0.15)
	caja("hall", Vector3(0, 2.5, zf - 5.5), Vector3(12.6, 5.0, 0.1), 0, 0.15)
	var centro := Vector2(0, 5.0)
	_arco(centro, 6.5, 5.7, zf, zf - 1.0)
	_enjutas(centro, 6.5, 11.5, zf)
	_vidriera(centro, 5.7, zf - 0.8)

func _v(p: Vector2, z: float) -> Vector3:
	return Vector3(p.x, p.y, z)

func _arco(c: Vector2, ro: float, ri: float, zf: float, zb: float) -> void:
	var st := _st("piedra_clara", 0.12)
	var seg := 28
	for i in seg:
		var d0 := Vector2.from_angle(PI * i / seg)
		var d1 := Vector2.from_angle(PI * (i + 1) / seg)
		_quad(st, _v(c + d0 * ro, zf), _v(c + d1 * ro, zf), _v(c + d1 * ri, zf), _v(c + d0 * ri, zf), Vector3.BACK)
		var hacia := -Vector3((d0 + d1).x, (d0 + d1).y, 0).normalized()
		_quad(st, _v(c + d0 * ri, zf), _v(c + d1 * ri, zf), _v(c + d1 * ri, zb), _v(c + d0 * ri, zb), hacia)

func _enjutas(c: Vector2, r: float, tope: float, zf: float) -> void:
	var st := _st("piedra", 0.15)
	var seg := 14
	for s in [-1.0, 1.0]:
		var esquina := Vector3(s * r, tope, zf)
		for i in seg:
			var a0: float = PI / 2 + (PI / 2) * i / seg * -s
			var a1: float = PI / 2 + (PI / 2) * (i + 1) / seg * -s
			_tri(st, esquina, _v(c + Vector2.from_angle(a0) * r, zf), _v(c + Vector2.from_angle(a1) * r, zf), Vector3.BACK)

func _vidriera(c: Vector2, r: float, z: float) -> void:
	var st := _st("vidriera", 0.12)
	var seg := 28
	for i in seg:
		_tri(st, _v(c, z), _v(c + Vector2.from_angle(PI * i / seg) * r, z), _v(c + Vector2.from_angle(PI * (i + 1) / seg) * r, z), Vector3.BACK)
	for k in range(1, 12):
		var a := PI * k / 12.0
		var d := Vector2.from_angle(a)
		var medio := c + d * (r / 2)
		caja_xf("hierro", Transform3D(Basis(Vector3.BACK, a), Vector3(medio.x, medio.y, z + 0.05)), Vector3(r, 0.07, 0.07), 0.05)
	for anillo in [2.6, 4.3]:
		for k in 16:
			var a := PI * (k + 0.5) / 16.0
			var p: Vector2 = c + Vector2.from_angle(a) * anillo
			caja_xf("hierro", Transform3D(Basis(Vector3.BACK, a + PI / 2), Vector3(p.x, p.y, z + 0.05)), Vector3(anillo * PI / 16 + 0.03, 0.07, 0.07), 0.05)
	caja("hierro", Vector3(c.x, c.y, z + 0.05), Vector3(r * 2, 0.16, 0.12), 0, 0.05)
	# reloj
	var disco := CylinderMesh.new()
	disco.top_radius = 0.95
	disco.bottom_radius = 0.95
	disco.height = 0.06
	disco.radial_segments = 24
	prim("reloj", disco, Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3(c.x, 8.6, z + 0.12)), 0.05)
	var aro := CylinderMesh.new()
	aro.top_radius = 1.1
	aro.bottom_radius = 1.1
	aro.height = 0.05
	aro.radial_segments = 24
	prim("hierro", aro, Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3(c.x, 8.6, z + 0.08)), 0.05)
	for aguja in [[0.6, 0.35], [0.85, 2.1]]:
		var a: float = aguja[1]
		var p: Vector2 = Vector2(c.x, 8.6) + Vector2.from_angle(a) * aguja[0] / 2
		caja_xf("hierro", Transform3D(Basis(Vector3.BACK, a), Vector3(p.x, p.y, z + 0.17)), Vector3(aguja[0], 0.06, 0.03), 0.05)

# ───────── faroles y utilería ─────────
var conos: Array[Vector3] = []

func _farol(p: Vector3) -> void:
	var hacia := -signf(p.x)
	cilindro("hierro", p, 0.16, 0.6, 0.06, 8)
	cilindro("hierro", p, 0.07, 5.7, 0.06, 8)
	caja("hierro", p + Vector3(hacia * 0.65, 5.6, 0), Vector3(1.3, 0.08, 0.08), 0, 0.05)
	caja("hierro", p + Vector3(hacia * 1.25, 5.5, 0), Vector3(0.6, 0.16, 0.34), 0, 0.05)
	caja("foco", p + Vector3(hacia * 1.25, 5.41, 0), Vector3(0.46, 0.03, 0.26), 0, 0.05)
	var luz := OmniLight3D.new()
	luz.name = "Farol"
	luz.position = p + Vector3(hacia * 1.25, 5.15, 0)
	_luz(luz, SODIO, 6.0, 16.0)
	conos.append(luz.position)

func _utileria() -> void:
	# en la plaza del juego estas coberturas las pone principal.gd
	if not plaza:
		for b in [Vector3(2.6, 0, -8.2), Vector3(3.3, 0, -8.6), Vector3(-4.2, 0, -16.0)]:
			cilindro("barril", b, 0.3, 0.88, 0.05, 14)
			for y in [0.28, 0.6]:
				cilindro("hierro", b + Vector3(0, y, 0), 0.31, 0.04, 0.05, 14)
		for j in [[Vector3(-3.2, 0, -9.5), 0.15], [Vector3(5.2, 0, -17.0), -0.25], [Vector3(-0.8, 0, -21.0), 0.05]]:
			caja("hormigon", j[0] + Vector3(0, 0.16, 0), Vector3(2.0, 0.32, 0.62), j[1], 0.06)
			caja("hormigon", j[0] + Vector3(0, 0.56, 0), Vector3(2.0, 0.5, 0.26), j[1], 0.06)
		# barrera rayada
		for x in [-4.4, -1.2]:
			caja("blanco", Vector3(x, 0.5, -12.5), Vector3(0.12, 1.0, 0.12), 0, 0.05)
		for k in 8:
			caja("rojo" if k % 2 == 0 else "blanco", Vector3(-4.5 + 0.4 * k + 0.2, 0.92, -12.5), Vector3(0.4, 0.2, 0.06), 0, 0.05)
		# cajones de madera
		caja("madera", Vector3(4.6, 0.35, -6.2), Vector3(0.7, 0.7, 0.7), 0.3, 0.05)
		caja("madera", Vector3(5.4, 0.35, -6.0), Vector3(0.7, 0.7, 0.7), -0.1, 0.05)
		caja("madera", Vector3(4.9, 1.05, -6.15), Vector3(0.7, 0.7, 0.7), 0.15, 0.05)
	# auto estacionado
	var ax := 7.7
	var az := -20.0
	caja("auto", Vector3(ax, 0.62, az), Vector3(1.8, 0.62, 4.3), 0, 0.06)
	caja("vidrio_oscuro", Vector3(ax, 1.18, az - 0.2), Vector3(1.6, 0.5, 2.1), 0, 0.06)
	caja("auto", Vector3(ax, 1.46, az - 0.2), Vector3(1.64, 0.06, 2.0), 0, 0.06)
	for rueda in [Vector3(-0.85, 0.33, 1.35), Vector3(0.85, 0.33, 1.35), Vector3(-0.85, 0.33, -1.35), Vector3(0.85, 0.33, -1.35)]:
		var m := CylinderMesh.new()
		m.top_radius = 0.33
		m.bottom_radius = 0.33
		m.height = 0.24
		m.radial_segments = 12
		prim("goma", m, Transform3D(Basis(Vector3.BACK, PI / 2), Vector3(ax, 0, az) + rueda), 0.05)
	# kiosco de diarios
	var k := Vector3(-11.6, 0.15, -15.5)
	caja("kiosco", k + Vector3(0, 1.3, 0), Vector3(1.6, 2.6, 2.6), 0, 0.06)
	caja("kiosco", k + Vector3(0.1, 2.68, 0), Vector3(2.3, 0.12, 3.2), 0, 0.06)
	caja("vidrio_local", k + Vector3(0.81, 1.45, 0), Vector3(0.04, 1.2, 2.2), 0, 0.06)
	var luz := OmniLight3D.new()
	luz.name = "Kiosco"
	luz.position = k + Vector3(1.4, 1.7, 0)
	_luz(luz, CALIDA, 1.2, 5.0)

# ───────── luces ─────────
func _luz(l: Light3D, color: Color, energia: float, alcance: float) -> void:
	l.light_color = color
	l.light_energy = energia
	l.light_bake_mode = Light3D.BAKE_STATIC
	l.shadow_enabled = true
	l.light_size = 0.2
	if l is OmniLight3D:
		l.omni_range = alcance
	elif l is SpotLight3D:
		l.spot_range = alcance
	poner(l)

func _luces() -> void:
	var luna := DirectionalLight3D.new()
	luna.name = "Luna"
	luna.basis = Basis.looking_at(Vector3(0.35, -0.6, 0.72).normalized())
	_luz(luna, Color(0.55, 0.65, 0.95), 0.45, 0)
	luna.light_angular_distance = 1.5
	for x in [-17.0, -11.0, 11.0, 17.0]:
		var s := SpotLight3D.new()
		s.name = "Reflector"
		s.position = Vector3(x, 0.4, -27.6)
		s.basis = Basis.looking_at((Vector3(x * 0.96, 11.0, -30.0) - s.position).normalized())
		s.spot_angle = 40
		_luz(s, Color(1.0, 0.84, 0.64), 14.0, 22.0)
	var hall := OmniLight3D.new()
	hall.name = "Hall"
	hall.position = Vector3(0, 3.2, -32.0)
	_luz(hall, Color(1.0, 0.8, 0.55), 3.0, 16.0)
	# conos de luz falsos bajo los faroles (no entran en el horneado)
	var cono := CylinderMesh.new()
	cono.top_radius = 0.2
	cono.bottom_radius = 2.4
	cono.height = 5.0
	cono.radial_segments = 16
	cono.cap_top = false
	cono.cap_bottom = false
	var aire := StandardMaterial3D.new()
	aire.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	aire.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	aire.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	aire.cull_mode = BaseMaterial3D.CULL_DISABLED
	aire.albedo_color = Color(1.0, 0.55, 0.25, 0.045)
	cono.material = aire
	for p in conos:
		var mi := MeshInstance3D.new()
		mi.name = "Cono"
		mi.mesh = cono
		mi.position = p - Vector3(0, 2.55, 0)
		mi.gi_mode = GeometryInstance3D.GI_MODE_DISABLED
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		poner(mi)
	var lm := LightmapGI.new()
	lm.name = "Luz"
	lm.quality = LightmapGI.BAKE_QUALITY_HIGH
	lm.denoiser_strength = 0.3
	lm.bounces = 3
	lm.directional = false
	lm.use_denoiser = true
	lm.environment_mode = LightmapGI.ENVIRONMENT_MODE_CUSTOM_COLOR
	lm.environment_custom_color = Color(0.05, 0.07, 0.13)
	lm.environment_custom_energy = 1.0
	lm.generate_probes_subdiv = LightmapGI.GENERATE_PROBES_SUBDIV_8
	lm.max_texture_size = 2048
	poner(lm)
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color(0.02, 0.025, 0.05)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.06, 0.07, 0.1)
	env.ambient_light_energy = 0.5
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.fog_enabled = true
	env.fog_light_color = Color(0.07, 0.08, 0.12)
	env.fog_density = 0.02
	var we := WorldEnvironment.new()
	we.name = "Ambiente"
	we.environment = env
	poner(we)
