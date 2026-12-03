# KWB Comfort Online

Consulte su caldera de biomasa KWB (regulador Comfort 3 / Easyfire) en Gladys.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **KWB Comfort Online** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

La integración lee la caldera **en local**, por Modbus TCP, en su red doméstica: no hace falta ninguna cuenta cloud de KWB. En el regulador, active la interfaz Modbus TCP y rellene:

- **Dirección IP de la caldera** (obligatoria) y **Puerto Modbus TCP** (502 por defecto);
- **Identificador Modbus** (1 por defecto);
- **Intervalo de actualización**: de 60 a 3600 segundos (300 por defecto).

El botón **Probar la conexión** comprueba la dirección.

## Dispositivos

Se crea un dispositivo **Caldera KWB** de solo lectura: instalación en marcha, temperatura de la caldera, de los humos, de la llama, ambiente (circuito de calefacción 1), del agua caliente y potencia (%). Abra la pestaña Descubrimiento y añádalo.

## Escenas y paneles

- Disparador **Caldera encendida o apagada**: se activa cuando la instalación arranca o se detiene (filtro por el nuevo estado; variable `state`).
- Disparador **Caldera inaccesible**: se activa cuando la caldera deja de responder (variable `host`).
- Acción **Leer la caldera ahora**: lee la caldera de inmediato; salidas `running` y `boiler_temperature`.
- Widget **Caldera KWB**: temperaturas de caldera y agua caliente, potencia, estado y botón de actualizar.

## Límites

Una caldera por integración. Las direcciones de registros siguen las documentadas para el Easyfire por la comunidad de Home Assistant; las temperaturas se leen en décimas de grado. Las consignas y modos de calefacción aún no se pueden escribir. El portal cloud KWB Comfort Online no tiene API pública y no se usa.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-kwb-comfort-online/issues).
