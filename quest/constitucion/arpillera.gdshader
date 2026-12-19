shader_type spatial;
uniform sampler2D tejido : source_color, filter_linear_mipmap, repeat_enable;

void fragment() {
	// Una lectura de textura. La costura y las bandas siguen la forma de cada saco.
	vec2 d = abs(UV - vec2(0.215, 0.5));
	vec2 aa = max(fwidth(UV), vec2(0.001));
	float linea = 1.0 - smoothstep(0.0, 0.005 + aa.y, d.y);
	float banda = 1.0 - smoothstep(0.004, 0.007 + aa.x, abs(d.x - 0.017));
	vec3 tela = texture(tejido, UV + vec2(COLOR.r * 2.0, COLOR.b)).rgb;
	ALBEDO = tela * COLOR.rgb * (1.12 - 0.38 * linea - 0.32 * banda);
	ROUGHNESS = 0.94;
}
