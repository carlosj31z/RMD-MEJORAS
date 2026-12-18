---
name: productos-pv1-pv2
description: Como sacar el listado de productos por seccion PV1/PV2 del portal RMD y SoftExpert
---
- MD.areaRmdTxt NO tiene PV1/PV2. Se deduce de los equipos: MD_ES_EQUIPO equipoId/CodigoGaci con '-PV1-' / '-PV2-'.
- PV1 = SOL ESTERILES-INY VIDRIO / INY PEBD / ESTERILES Y LIOFILIZADOS. PV2 = SOLUCIONES OFTALMICAS + GRAN VOLUMEN 3 (bolsas). Todo Planta ATE.
- MD.codigo no es el master: enlazar versiones por codigoversionprincipal (+ mdIdVersionAnt).
- Carlos prefiere ver la ULTIMA version de cada master con su estado, solo productos (sin LINEA/PLANTILLA/PRUEBA), ordenado por producto en bloque (FAB, ENV, INSP, ACO). El ultimo estado NO es Solicitud Rechazada ni Cancelado (se saltan).
- ACONDICIONADO e INSPECCIÓN no tienen equipos PV: buscarlos por nombre en Planta ATE (areaRmdTxt «ACONDICIONADO PV»); juntar masters de misma raiz de descripcion+etapa. Pendiente: si Inactivo antes de un cancelado se salta.
- SoftExpert: FPRO-353 «Listado de productos por seccion y forma farmaceutica» (sin permiso de descarga con la cuenta de Carlos); IPV1-P215 productos linea 4 PV1. searchDocument no devuelve STATUS.
