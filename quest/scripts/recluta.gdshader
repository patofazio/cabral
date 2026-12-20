shader_type spatial;
// Cuerpo con su textura original (con_textura) o pieza de equipo de color fijo (tinte).
// Un brillo de contorno frío separa la silueta del fondo de noche.
// Lo que queda bajo el asfalto no se dibuja: así se hunde el cuerpo al final de la caída.
uniform sampler2D piel : source_color, filter_linear_mipmap;
uniform bool con_textura = true;
uniform vec3 tinte : source_color = vec3(0.2, 0.23, 0.14);
uniform vec3 contorno : source_color = vec3(0.55, 0.7, 1.0);
uniform float fuerza_contorno = 0.35;
varying float altura;
void vertex() {
	altura = (MODEL_MATRIX * vec4(VERTEX, 1.0)).y;
}
void fragment() {
	if (altura < -0.005) discard;
	ALBEDO = con_textura ? texture(piel, UV).rgb : tinte;
	ROUGHNESS = con_textura ? 0.62 : 0.8;
	float borde = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0);
	EMISSION = contorno * borde * fuerza_contorno;
}
