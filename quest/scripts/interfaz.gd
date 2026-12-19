extends Node2D
## Señalética y tablero. Cada superficie se dibuja solo al cambiar los datos.
const TINTA := Color("#091724")
const MARCO := Color("#264459")
const AZUL := Color("#10293b")
const ORO := Color("#ffbd50")
const MARFIL := Color("#fff5df")
const CELESTE := Color("#7edaf5")
const GRIS := Color("#aec9d7")
const ROJO := Color("#ff765f")
const VERDE := Color("#74edc2")
var datos := {}
var fuente: Font
var fuerte: FontVariation
var lienzo: SubViewport
var es_menu := false

func montar(padre: Node3D, menu: bool) -> MeshInstance3D:
	es_menu = menu
	fuente = ThemeDB.fallback_font
	fuerte = FontVariation.new()
	fuerte.base_font = fuente
	fuerte.variation_embolden = 0.68
	lienzo = SubViewport.new()
	lienzo.size = Vector2i(1152, 720) if menu else Vector2i(576, 256)
	lienzo.disable_3d = true
	lienzo.render_target_update_mode = SubViewport.UPDATE_DISABLED
	lienzo.add_child(self)
	var panel := MeshInstance3D.new()
	var q := QuadMesh.new()
	q.size = Vector2(2.08, 1.30) if menu else Vector2(0.285, 0.127)
	panel.mesh = q
	panel.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	padre.add_child(panel)
	panel.add_child(lienzo)
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.disable_fog = true
	m.albedo_texture = lienzo.get_texture()
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR
	if menu:
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		m.no_depth_test = true
		m.render_priority = 15
	panel.material_override = m
	return panel

func mostrar(nuevo: Dictionary) -> void:
	if datos == nuevo:
		return
	datos = nuevo
	queue_redraw()
	lienzo.render_target_update_mode = SubViewport.UPDATE_ONCE

func rect(x: float, y: float, w: float, h: float, c: Color) -> void:
	draw_rect(Rect2(x,y,w,h), c)

func texto(t: String, x: float, y: float, tam: int, c: Color, negrita := false, ancho := 0.0) -> void:
	var f: Font = fuerte if negrita else fuente
	if ancho > 0:
		while tam > 16 and f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, tam).x > ancho - 8:
			tam -= 1
		x += (ancho - f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, tam).x) / 2
	draw_string(f, Vector2(roundf(x), y), t, HORIZONTAL_ALIGNMENT_LEFT, -1, tam, c)

func _draw() -> void:
	if datos.is_empty():
		return
	if es_menu:
		_menu()
	else:
		_muneca()

func estacion() -> void:
	# Silueta del hall central, reloj y andenes.
	var centro := Vector2(900, 248)
	var linea := Color("#6593a9")
	for radio in [106, 93, 48]:
		draw_arc(centro, radio, PI, TAU, 48, linea, 3, true)
	for i in range(1, 12):
		var v := Vector2.from_angle(PI + PI * i / 12.0)
		draw_line(centro + v * 48, centro + v * 93, linea, 2, true)
	for i in [-1, 1]:
		var x: int = 900 + i * 122
		rect(x-8, 164, 16, 111, linea)
		rect(x-12, 157, 24, 6, ORO)
		rect(x-2, 129, 4, 25, linea)
		var ala := 707 if i == -1 else 1039
		rect(ala, 205, 57, 4, linea)
		for j in 3:
			rect(ala + 20*j, 220, 13, 32, linea)
	rect(702, 269, 396, 5, linea)
	rect(791, 246, 218, 4, linea)
	draw_circle(centro, 37, TINTA)
	draw_circle(centro, 33, ORO, false, 4, true)
	draw_line(centro, centro+Vector2(0,-22), ORO, 4, true)
	draw_line(centro, centro+Vector2(17,6), ORO, 4, true)
	for j in 3:
		rect(824, 101 + 8*j, 152, 8, MARFIL if j == 1 else CELESTE)
	draw_circle(Vector2(900,113), 7, ORO)

func _menu() -> void:
	rect(0,0,1152,720,TINTA)
	rect(0,0,1152,9,ORO)
	rect(0,9,1152,66,AZUL)
	texto("BUENOS AIRES    /    PLAZA CONSTITUCIÓN", 46, 55, 29, CELESTE, true)
	texto("MISIÓN   01", 793, 55, 29, ORO, true, 180)
	rect(986,24,2,36,MARCO)
	texto("V6.2", 1000, 55, 29, GRIS, true, 109)
	if datos.estado == "espera":
		texto("CABRAL", 39, 218, 153, MARFIL, true)
		texto("Defendé la estación", 51, 282, 46, ORO, true)
		estacion()
	else:
		var victoria: bool = datos.estado == "ganaste"
		texto("OLEADA SUPERADA" if victoria else "CAÍSTE EN COMBATE", 45, 178, 79, VERDE if victoria else ROJO, true)
		for i in 4:
			var x := 46 + 275 * i
			texto(str(datos.totales[i]), x, 274, 66, MARFIL, true)
			texto(["BAJA" if datos.totales[0] == 1 else "BAJAS","CORTES","RACHA","COMBO"][i], x+83, 267, 23, GRIS, true)
	rect(46,310,1060,3,MARCO)
	texto("DIFICULTAD", 48, 359, 29, GRIS, true)
	texto("A  Cambiar" if datos.vr else "R  Cambiar", 48, 403, 30, CELESTE)
	for i in 3:
		var x := 311 + i * 269
		var activo: bool = datos.nivel == i
		rect(x, 335, 256, 76, CELESTE if activo else AZUL)
		texto(datos.niveles[i], x, 385, 34, TINTA if activo else MARFIL, true, 256)
	rect(46,439,1060,3,MARCO)
	var teclas := ["X","A","B","GRIP"] if datos.vr else ["Q","R","G","F"]
	for i in 4:
		var x := 48 + i * 264
		var w := 91 if i == 3 and datos.vr else 57
		draw_rect(Rect2(x,467,w,53), MARCO, false, 3)
		texto(teclas[i],x,505,29,CELESTE,true,w)
		texto(["Arma","Recargar","Granada","Agarrar"][i],x+w+14,505,32,MARFIL)
	texto("Grip derecho para cubrirte   ·   Dispará al aro de la granada" if datos.vr else "Clic derecho para cubrirte   ·   Dispará al aro de la granada", 46,572,32,GRIS,false,1060)
	rect(0,606,1152,114,ORO)
	var boton := "GATILLO" if datos.vr else "CLIC"
	texto(boton + ("   /   EMPEZAR" if datos.estado == "espera" else "   /   JUGAR DE NUEVO"),0,679,45,TINTA,true,1152)
	for x in [47,68,1053,1074]:
		draw_polyline(PackedVector2Array([Vector2(x,646),Vector2(x+14,663),Vector2(x,680)]), TINTA, 6, true)

func _muneca() -> void:
	rect(0,0,576,256,TINTA)
	var salud: Color = ROJO if datos.vida <= 30 else VERDE
	rect(0,0,576,6,salud)
	rect(20,35,34,10,salud)
	rect(32,23,10,34,salud)
	texto(str(datos.vida),66,71,65,MARFIL,true)
	for i in 10:
		rect(22+21*i,89,17,15,salud if datos.vida > i*10 else MARCO)
	rect(251,21,3,88,MARCO)
	texto(datos.arma,275,49,31,CELESTE,true)
	texto("%02d" % datos.balas,274,108,61,ORO if datos.balas < 4 else MARFIL,true)
	texto("/ %d" % datos.maximo,365,104,36,GRIS)
	rect(465,21,3,88,MARCO)
	draw_circle(Vector2(504,73),17,ORO)
	rect(498,47,12,13,ORO)
	rect(496,41,25,6,ORO)
	texto(str(datos.granadas),530,88,43,MARFIL,true)
	rect(0,124,576,58,AZUL)
	rect(0,182,576,7,MARCO)
	rect(0,182,5.76*datos.furia,7,ORO)
	texto("QUEDAN  %02d" % datos.quedan,22,165,32,MARFIL,true)
	texto("BAJAS  %02d" % datos.bajas,344,165,32,MARFIL,true)
	var aviso: String = datos.aviso
	if aviso.is_empty():
		aviso = "EN COBERTURA" if datos.cubierto else "FURIA   %d%%" % datos.furia
	var tono := ROJO if "GRANADA" in aviso or "SIN BALAS" in aviso else ORO if datos.aviso != "" else CELESTE
	texto(aviso,8,232,33,tono,true,560)

