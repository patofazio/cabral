shader_type spatial;
uniform sampler2D piedra : source_color, filter_linear_mipmap, repeat_enable;
varying vec3 local;
void vertex() {
	local = VERTEX;
}
void fragment() {
	vec3 base = texture(piedra, UV * vec2(2.0, 0.7)).rgb;
	float fase = (local.x + local.y) * 3.0;
	float borde = min(0.48, fwidth(fase));
	float raya = smoothstep(0.5 - borde, 0.5 + borde, fract(fase));
	vec3 pintura = mix(vec3(0.94,0.15,0.08),vec3(1.0,0.94,0.81),raya);
	float franja = 1.0 - smoothstep(0.085,0.094,abs(local.y - 0.09));
	ALBEDO = mix(base, pintura * (0.45 + base.r), franja * 0.86);
	ROUGHNESS = 0.91;
}
