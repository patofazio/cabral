extends SceneTree
# Ejecutar con --headless --script herramientas/transporte.gd después de importar las fuentes.
func _initialize() -> void:
	for file in ["Bus.fbx","police.glb"]:
		var modelo = load("res://constitucion/ciudad/"+file).instantiate()
		var bus: bool = file == "Bus.fbx"
		var colores := {"Bottom":"bb2824","Top":"eee3c4","Bumper":"768391","Details":"deb962","Windows":"233d50","Lights":"ffdf86","Material":"161a21"}
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		for m in modelo.find_children("*","MeshInstance3D",true,false):
			var t: Transform3D = m.transform
			var padre = m.get_parent()
			while padre != modelo:
				t = padre.transform * t
				padre = padre.get_parent()
			if bus:
				t = Transform3D(Basis.from_scale(Vector3(2.8,1.94,1.42)),Vector3.ZERO)*Transform3D(Basis.IDENTITY,Vector3(-1.765,1.121547,0))*t
			else:
				t = t.scaled(Vector3.ONE*1.34)
			for i in m.mesh.get_surface_count():
				var a = m.mesh.surface_get_arrays(i)
				var mat = m.get_active_material(i)
				var foto: Image
				if not bus:
					foto = mat.albedo_texture.get_image()
					if foto.is_compressed(): foto.decompress()
				for j in a[Mesh.ARRAY_INDEX]:
					var color: Color
					if bus:
						color = Color(colores[mat.resource_name])
					else:
						var uv = a[Mesh.ARRAY_TEX_UV][j]
						color = foto.get_pixel(clampi(int(uv.x*foto.get_width()),0,foto.get_width()-1),clampi(int(uv.y*foto.get_height()),0,foto.get_height()-1))
					st.set_color(color)
					st.set_normal((t.basis.inverse().transposed()*a[Mesh.ARRAY_NORMAL][j]).normalized())
					st.add_vertex(t*a[Mesh.ARRAY_VERTEX][j])
		st.index()
		var material := StandardMaterial3D.new()
		material.vertex_color_use_as_albedo = true
		material.vertex_color_is_srgb = true
		material.roughness = 0.73
		st.set_material(material)
		var mesh := st.commit()
		print(file,mesh.get_aabb(),mesh.surface_get_array_index_len(0)/3)
		var err := ResourceSaver.save(mesh,"res://constitucion/ciudad/"+("colectivo" if bus else "patrulla")+".res",ResourceSaver.FLAG_COMPRESS)
		assert(err == OK)
		modelo.free()
	quit()

