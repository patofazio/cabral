extends Node3D
## Poses estáticas de Godot XR Tools. Sólo actualizamos huesos durante las transiciones.
var derecha := false
var huesos: Skeleton3D
var poses: Array[Dictionary] = []
var mezcla := 0.0
var presion := 0.0
var anterior := Vector3(-1,-1,-1)

func _ready() -> void:
	var escena := preload("res://constitucion/guantes/Hand_Glove_low_R.gltf") if derecha else preload("res://constitucion/guantes/Hand_Glove_low_L.gltf")
	var mano := escena.instantiate()
	add_child(mano)
	huesos = mano.find_children("*","Skeleton3D",true,false)[0]
	var cuero := StandardMaterial3D.new()
	cuero.albedo_texture = preload("res://constitucion/guantes/guante.png")
	cuero.roughness = 0.85
	for m in mano.find_children("*","MeshInstance3D",true,false):
		m.material_override = cuero
		m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	for nombre in ["Defaultpose","Cup","Pistol","Grip","Hold"]:
		var clip: Animation = load("res://constitucion/guantes/%s_%s.res" % ["right" if derecha else "left",nombre])
		var pose := {}
		for i in clip.get_track_count():
			if clip.track_get_type(i) == Animation.TYPE_ROTATION_3D:
				var id := huesos.find_bone(clip.track_get_path(i).get_subname(0))
				if id >= 0:
					pose[id] = clip.track_get_key_value(i,0)
		poses.append(pose)
	animar(1.0,false,false,derecha)

func animar(dt: float, ocupado: bool, gatillo: bool, arma: bool) -> void:
	mezcla = move_toward(mezcla,float(ocupado),dt*8)
	presion = move_toward(presion,float(gatillo),dt*14)
	var actual := Vector3(mezcla,presion,float(arma))
	if anterior == actual:
		return
	anterior = actual
	position = Vector3(0.026,-0.04,0.097) if arma else Vector3(0.037 if derecha else -0.037,0.029,0.082)
	for id in poses[0]:
		var q: Quaternion = poses[2][id] if arma else poses[0][id]
		if arma and String(huesos.get_bone_name(id)).begins_with("Index"):
			q = q.slerp(poses[3][id],presion*0.46)
		elif not arma:
			q = q.slerp(poses[4][id],presion)
		huesos.set_bone_pose_rotation(id,q.slerp(poses[1][id],mezcla))
