@tool
## Solo actúa si la variable de entorno HORNEAR tiene la ruta de una escena: la abre, hornea su LightmapGI, guarda y cierra el editor.
extends EditorPlugin

func _enter_tree() -> void:
	var escena := OS.get_environment("HORNEAR")
	if escena != "":
		_hornear.call_deferred(escena)

func _botones(n: Node, out: Array) -> void:
	if n is Button:
		out.append(n)
	for h in n.get_children():
		_botones(h, out)

func _hornear(escena: String) -> void:
	for i in 30: await get_tree().process_frame
	EditorInterface.open_scene_from_path(escena)
	for i in 10: await get_tree().process_frame
	var raiz := EditorInterface.get_edited_scene_root()
	var lm: LightmapGI = raiz.find_children("*", "LightmapGI", true, false)[0]
	EditorInterface.set_main_screen_editor("3D")
	EditorInterface.edit_node(lm)
	EditorInterface.get_selection().clear()
	EditorInterface.get_selection().add_node(lm)
	for i in 10: await get_tree().process_frame
	var bs := []
	_botones(EditorInterface.get_base_control(), bs)
	var boton: Button
	for b in bs:
		if b.is_visible_in_tree() and ("Lightmap" in b.text):
			print("HORNEAR boton: ", b.text)
			boton = b
	if boton == null:
		print("HORNEAR ERROR sin boton")
		get_tree().quit(1)
		return
	boton.pressed.emit()
	for i in 5: await get_tree().process_frame
	for w in get_tree().root.find_children("*", "EditorFileDialog", true, false):
		if w.visible:
			var destino := escena.get_basename() + ".lmbake"
			print("HORNEAR archivo: ", destino)
			w.hide()
			w.file_selected.emit(destino)
	for i in 600:
		await get_tree().process_frame
		if lm.light_data != null:
			break
	print("HORNEAR datos: ", lm.light_data)
	for w in EditorInterface.get_base_control().get_tree().root.find_children("*", "AcceptDialog", true, false):
		if w.visible:
			print("HORNEAR dialogo: ", w.title, " | ", w.dialog_text)
	EditorInterface.save_scene()
	for i in 10: await get_tree().process_frame
	print("HORNEAR FIN")
	get_tree().quit(0 if lm.light_data else 2)
