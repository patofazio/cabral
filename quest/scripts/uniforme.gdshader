shader_type spatial;
varying float altura;
uniform bool granadero = false;
void vertex() {
	altura = (MODEL_MATRIX * vec4(VERTEX,1.0)).y;
}
void fragment() {
	if (altura < -0.005) discard;
	vec3 c = min(COLOR.rgb,vec3(0.42));
	if (granadero) c = vec3(0.95,0.24,0.015);
	ALBEDO = OUTPUT_IS_SRGB ? sqrt(c) : c;
	ROUGHNESS = 0.78;
}
