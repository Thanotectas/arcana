# Medir cada comentario de la ronda en grupos (skill 9)

Para saber qué comentarios de Sibila traen gente, cada uno se anota en la tabla `comentarios_grupos` (migración 0107,
pendiente de aplicar con el sí de Alejandro). Sin nombres ni textos de otras personas.

## Al publicar (quien hace la ronda)

```sql
insert into public.comentarios_grupos (pagina, idioma, grupo, url_comentario, practica, apertura, lleva_pregunta, lleva_invitacion, destino_invitacion)
values ('Mi Arcana Türkiye', 'tr', 'ücretsiz kahve fali _ tarot_yildizname', 'https://facebook.com/…', 'taza', 'senalar', true, false, null);
```

`apertura`: senalar, comparar, preguntar, emocion o tradicion (las cinco de la guía de enganche).

## Al día siguiente (al empezar la ronda)

- Abrir cada comentario de ayer, anotar `reacciones`, `respuestas` y `medido_en = now()`.
- A quien respondió, Sibila le contesta una vez (conversación que sigue) y se marca `sibila_volvio = true`.

## Lo que lee la app de crecimiento

- La vista `comentarios_grupos_resumen` (30 días por idioma, apertura y cierre). La rutina diaria de la app puede sumarla
  con una consulta de solo lectura, como ya hace con el embudo.
- Con 10 comentarios medidos por idioma, la app recomienda la apertura y el cierre que más respuestas traen.
