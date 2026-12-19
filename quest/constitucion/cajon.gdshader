shader_type spatial;
uniform sampler2D tablas : source_color, filter_linear_mipmap, repeat_enable;
void fragment() {
	// Cada cara de BoxMesh ocupa una celda de un atlas de 3 por 2.
	vec2 p = fract(UV * vec2(3.0, 2.0));
	vec2 borde = min(p, 1.0-p);
	float d = min(borde.x,borde.y);
	float diagonal = abs(p.x-p.y);
	bool marco = d < 0.09;
	bool refuerzo = !marco && diagonal < 0.063;
	vec2 uv = p;
	if (marco && borde.x < borde.y) {
		uv = vec2(p.y, borde.x);
	} else if (refuerzo) {
		uv = vec2(p.x, 0.05 + diagonal * 0.7);
	}
	float sombra = min(abs(d-0.09), marco ? 1.0 : abs(diagonal-0.063));
	float clavo = smoothstep(0.009,0.015,length(borde-0.045));
	ALBEDO = texture(tablas,uv).rgb * (marco || refuerzo ? 1.13 : 0.78)
			* mix(0.35,1.0,smoothstep(0.0,0.012,sombra)) * mix(0.25,1.0,clavo);
	ROUGHNESS = 0.88;
}
