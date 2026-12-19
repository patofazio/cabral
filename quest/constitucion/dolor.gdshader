shader_type spatial;
render_mode unshaded, fog_disabled, depth_test_disabled, depth_draw_never;
uniform float intensidad = 0.0;
void fragment(){
	vec2 p = (SCREEN_UV - 0.5) * 2.0;
	ALBEDO = vec3(0.8, 0.025, 0.008);
	ALPHA = smoothstep(0.35,1.36,dot(p,p)) * intensidad;
}
