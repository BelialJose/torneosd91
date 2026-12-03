const listaTorneos = document.getElementById("listaTorneos");

function mostrarTorneos() {
    if (!listaTorneos || typeof torneos === "undefined") {
        return;
    }

    listaTorneos.innerHTML = torneos.map(torneo => `
        <article class="tarjeta">
            <h3>${torneo.nombre}</h3>
            <p>Juego: ${torneo.juego}</p>
            <p>Formato: ${torneo.formato}</p>
        </article>
    `).join("");
}

mostrarTorneos();


function mostrarEquipos() {
    const grupoA = document.getElementById("grupoA");
    const grupoB = document.getElementById("grupoB");

    if (!grupoA || !grupoB || typeof equipos === "undefined") return;

    const equiposActivos = equipos.filter(equipo =>
        String(equipo.activo).toLowerCase() === "si"
    );

    function crearTarjetas(lista) {
        return lista.map(equipo => `
            <article class="tarjetaEquipo">
                <img src="${equipo.escudo}" alt="Escudo de ${equipo.nombre}">
                <h4>${equipo.nombre}</h4>
                <p>${equipo.participante}</p>
            </article>
        `).join("");
    }

    grupoA.innerHTML = crearTarjetas(
        equiposActivos.filter(equipo => equipo.grupo === "A")
    );

    grupoB.innerHTML = crearTarjetas(
        equiposActivos.filter(equipo => equipo.grupo === "B")
    );
}



function mostrarPosiciones() {
    const contenedores = {
        A: [
            document.getElementById("tablaGrupoA"),
            document.getElementById("inicioTablaGrupoA")
        ],
        B: [
            document.getElementById("tablaGrupoB"),
            document.getElementById("inicioTablaGrupoB")
        ]
    };

    function crearTabla(grupo) {
        const equiposGrupo = equipos.filter(equipo =>
            equipo.grupo === grupo &&
            String(equipo.activo).toLowerCase() === "si"
        );

        const partidosGrupo = partidos.filter(partido =>
            partido.grupo === grupo &&
            partido.fase === "Grupos"
        );

        const posiciones = calcularPosiciones(
            equiposGrupo,
            partidosGrupo,
            configuracion
        );

        return `
            <div class="tablaScroll">
                <table class="tablaPosiciones">
                    <thead>
                        <tr>
                            <th>POS</th>
                            <th>EQUIPO</th>
                            <th>PTS</th>
                            <th>PJ</th>
                            <th>PG</th>
                            <th>PE</th>
                            <th>PP</th>
                            <th>GF</th>
                            <th>GC</th>
                            <th>DG</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${posiciones.map((equipo, indice) => `
                            <tr>
                                <td>${indice + 1}</td>
                                <td class="equipoTabla">
                                    <img src="${equipo.escudo}" alt="Escudo de ${equipo.nombre}">
                                    <span>${equipo.participante}</span>
                                </td>
                                <td>${equipo.PTS}</td>
                                <td>${equipo.PJ}</td>
                                <td>${equipo.PG}</td>
                                <td>${equipo.PE}</td>
                                <td>${equipo.PP}</td>
                                <td>${equipo.GF}</td>
                                <td>${equipo.GC}</td>
                                <td>${equipo.DG}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }

    ["A", "B"].forEach(grupo => {
        const tabla = crearTabla(grupo);

        contenedores[grupo].forEach(contenedor => {
            if (contenedor) {
                contenedor.innerHTML = tabla;
            }
        });
    });
}



function mostrarPartidos() {
    const listaPartidos = document.getElementById("listaPartidos");
    const inicioPartidos = document.getElementById("inicioPartidos");

    const jornadasEnCurso = String(configuracion.jornadasEnCurso || "")
        .split(/[,.]/)
        .map(jornada => Number(jornada.trim()))
        .filter(jornada => Number.isInteger(jornada) && jornada > 0);

    const partidosGrupos = partidos.filter(partido =>
        partido.fase === "Grupos"
    );

    const buscarEquipo = id =>
        equipos.find(equipo => equipo.idEquipo === id);

    const jornadas = [...new Set(
        partidosGrupos.map(partido => Number(partido.jornada))
    )].filter(Number.isInteger).sort((a, b) => a - b);

    function crearJornadas(listaJornadas) {
        if (listaJornadas.length === 0) {
            return `
                <p class="mensaje">
                    No hay jornadas en curso actualmente.
                </p>
            `;
        }

        return listaJornadas.map(jornada => {
            const partidosJornada = partidosGrupos.filter(partido =>
                Number(partido.jornada) === jornada
            );

            const estaEnCurso = jornadasEnCurso.includes(jornada);

            return `
                <div class="jornada ${estaEnCurso ? "enCurso" : ""}">
                    <h3>
                        JORNADA ${jornada}
                        ${estaEnCurso
                            ? '<span class="etiquetaEnCurso">EN CURSO</span>'
                            : ""
                        }
                    </h3>

                    ${partidosJornada.map(partido => {
                        const local = buscarEquipo(partido.idLocal);
                        const visitante = buscarEquipo(partido.idVisitante);

                        if (!local || !visitante) return "";

                        const finalizado = partido.estado === "finalizado";

                        return `
                            <article class="partido">
                                <div class="equipoPartido">
                                    <img src="${local.escudo}" alt="">
                                    <span>${local.participante}</span>
                                </div>

                                <div class="marcador">
                                    ${finalizado
                                        ? `${partido.golesLocal} - ${partido.golesVisitante}`
                                        : "VS"
                                    }
                                </div>

                                <div class="equipoPartido">
                                    <img src="${visitante.escudo}" alt="">
                                    <span>${visitante.participante}</span>
                                </div>

                                <p class="estadoPartido ${finalizado ? "partidoFinalizado" : "partidoPendiente"}">
                                    ${finalizado ? "FINALIZADO" : "PENDIENTE"}
                                </p>
                            </article>
                        `;
                    }).join("")}
                </div>
            `;
        }).join("");
    }

    if (listaPartidos) {
        listaPartidos.innerHTML = crearJornadas(jornadas);
    }

    if (inicioPartidos) {
        const jornadasActivas = jornadas.filter(jornada =>
            jornadasEnCurso.includes(jornada)
        );

        inicioPartidos.innerHTML = crearJornadas(jornadasActivas);
    }
}


function mostrarGoleadores() {
    const listaGoleadores = document.getElementById("listaGoleadores");

    if (!listaGoleadores) return;

    const goleadoresOrdenados = goleadores
        .filter(registro =>
            registro.idTorneo === configuracion.idTorneo
        )
        .sort((a, b) => Number(b.goles) - Number(a.goles));

    const buscarEquipo = id =>
        equipos.find(equipo => equipo.idEquipo === id);

    if (goleadoresOrdenados.length === 0) {
        listaGoleadores.innerHTML = `
            <tr>
                <td colspan="3" class="mensaje">
                    Todavía no hay goleadores registrados.
                </td>
            </tr>
        `;
        return;
    }
    let posicion = 0;
    let golesAnterior = null;
    listaGoleadores.innerHTML = goleadoresOrdenados.map((registro, indice) => {
        const equipo = buscarEquipo(registro.idEquipo);
        const golesActuales = Number(registro.goles);

        if (golesActuales !== golesAnterior) {
            posicion = indice + 1;
        }

golesAnterior = golesActuales;

        if (!equipo) return "";

        return `
            <tr>
                <td>${posicion}</td>

                <td>
                    <div class="equipoTabla">
                        <img src="${equipo.escudo}" alt="">
                        <div>
                            <strong>${registro.jugador}</strong>
                            <small>${equipo.nombre}</small>
                        </div>
                    </div>
                </td>

                <td><strong>${registro.goles}</strong></td>
            </tr>
        `;
    }).join("");
}



function mostrarCuadroEliminatorias() {
    const contenedor = document.getElementById("cuadroEliminatorias");
    if (!contenedor) return;

    const gruposConfirmados =
        String(configuracion.gruposCerrados || "").trim().toUpperCase() === "SI";

    const buscarEquipo = id =>
        equipos.find(equipo => String(equipo.idEquipo) === String(id));

    const partidosEliminatorias = partidos.filter(partido =>
        ["Cuartos", "Semifinal", "Final"].includes(
            String(partido.fase).trim()
        )
    );

    const buscarPartido = orden =>
    partidosEliminatorias.find(partido =>
        partido.idTorneo === configuracion.idTorneo &&
        String(partido.ordenRonda).trim().toUpperCase() === orden
    );

    function obtenerClasificados(grupo) {
        if (gruposConfirmados) {
            const columna = grupo === "A"
                ? configuracion.clasificadosA
                : configuracion.clasificadosB;

            return String(columna || "")
                .split(",")
                .map(id => buscarEquipo(id.trim()))
                .filter(Boolean);
        }

        const equiposGrupo = equipos.filter(equipo =>
            equipo.grupo === grupo &&
            String(equipo.activo).toLowerCase() === "si"
        );

        const partidosGrupo = partidos.filter(partido =>
            partido.grupo === grupo &&
            partido.fase === "Grupos"
        );

        return calcularPosiciones(
            equiposGrupo,
            partidosGrupo,
            configuracion
        ).slice(0, 4);
    }

    function obtenerGanador(partido, equipoLocal = null, equipoVisitante = null) {
    if (!partido || String(partido.estado).toLowerCase() !== "finalizado") {
        return null;
    }

    const golesLocal = Number(partido.golesLocal);
    const golesVisitante = Number(partido.golesVisitante);

    if (
        partido.golesLocal === "" ||
        partido.golesVisitante === "" ||
        !Number.isInteger(golesLocal) ||
        !Number.isInteger(golesVisitante)
    ) {
        return null;
    }

    if (golesLocal > golesVisitante) {
        return equipoLocal || buscarEquipo(partido.idLocal);
    }

    if (golesVisitante > golesLocal) {
        return equipoVisitante || buscarEquipo(partido.idVisitante);
    }

    if (golesLocal === golesVisitante && partido.ganadorPenales) {
        return buscarEquipo(partido.ganadorPenales);
    }

    return null;
}

    function equipoDesdePartido(partido, lado, alternativa) {
        if (partido) {
            const id = lado === "local"
                ? partido.idLocal
                : partido.idVisitante;

            if (id) return buscarEquipo(id);
        }

        return alternativa || null;
    }

    function mostrarEquipo(equipo, textoAlternativo) {
        if (!equipo) {
            return `
                <div class="equipoEliminatoria pendiente">
                    <span>${textoAlternativo || "Por definir"}</span>
                </div>
            `;
        }

        return `
            <div class="equipoEliminatoria">
                <img src="${equipo.escudo}" alt="">
                <span>${equipo.participante || equipo.nombre}</span>
            </div>
        `;
    }

    function crearTarjeta(orden, titulo, partido, local, visitante, proyectado = false) {
        const finalizado = partido &&
            String(partido.estado).toLowerCase() === "finalizado";

        const golesLocal = partido ? partido.golesLocal : "";
        const golesVisitante = partido ? partido.golesVisitante : "";

        const marcador = finalizado
            ? `<div class="marcadorEliminatoria">
                    ${golesLocal} - ${golesVisitante}
                </div>`
            : "";

        const penales = finalizado &&
            Number(golesLocal) === Number(golesVisitante) &&
            partido.penalesLocal !== "" &&
            partido.penalesVisitante !== ""
            ? `<small class="penalesEliminatoria">
                    Penales: ${partido.penalesLocal} - ${partido.penalesVisitante}
                </small>`
            : "";

        let estado = "PENDIENTE";

        if (finalizado) {
        estado = "FINALIZADO";
        } else if (proyectado) {
        estado = "PROYECTADO";
        } else if (
        partido &&
        String(partido.estado).trim().toLowerCase() === "en_juego"
        ) {
        estado = "EN JUEGO";
        }

        return `
            <article class="tarjetaEliminatoria">
                <div class="tituloEliminatoria">
                    <strong>${titulo}</strong>
                    <small>${estado}</small>
                </div>

                ${mostrarEquipo(local, "Por definir")}
                ${marcador}
                ${mostrarEquipo(visitante, "Por definir")}
                ${penales}
            </article>
        `;
    }

    const grupoA = obtenerClasificados("A");
    const grupoB = obtenerClasificados("B");

    const crucesProyectados = [
        [grupoA[0], grupoB[3]],
        [grupoA[1], grupoB[2]],
        [grupoB[0], grupoA[3]],
        [grupoB[1], grupoA[2]]
    ];

    const cuartos = ["C1", "C2", "C3", "C4"].map((orden, indice) => {
        const partido = buscarPartido(orden);

        const localAlternativo = partido
            ? null
            : crucesProyectados[indice][0];

        const visitanteAlternativo = partido
            ? null
            : crucesProyectados[indice][1];

        return {
            partido,
            local: equipoDesdePartido(partido, "local", localAlternativo),
            visitante: equipoDesdePartido(partido, "visitante", visitanteAlternativo)
        };
    });

    const ganadoresCuartos = cuartos.map(cruce =>
        obtenerGanador(cruce.partido)
    );

    const semifinales = [
    {
        orden: "S1",
        titulo: "SEMIFINAL 1",
        local: ganadoresCuartos[0],
        visitante: ganadoresCuartos[3]
    },
    {
        orden: "S2",
        titulo: "SEMIFINAL 2",
        local: ganadoresCuartos[1],
        visitante: ganadoresCuartos[2]
    }
    ].map(semifinal => {
        const partido = buscarPartido(semifinal.orden);

        return {
            ...semifinal,
            partido,
            local: equipoDesdePartido(partido, "local", semifinal.local),
            visitante: equipoDesdePartido(partido, "visitante", semifinal.visitante)
        };
    });

    const ganadoresSemifinales = semifinales.map(semifinal =>
    obtenerGanador(
        semifinal.partido,
        semifinal.local,
        semifinal.visitante
    )
);

    const partidoFinal = buscarPartido("F1");

    const finalLocal = equipoDesdePartido(
        partidoFinal,
        "local",
        ganadoresSemifinales[0]
    );

    const finalVisitante = equipoDesdePartido(
        partidoFinal,
        "visitante",
        ganadoresSemifinales[1]
    );

    const campeon = obtenerGanador(
    partidoFinal,
    finalLocal,
    finalVisitante
);

    const cuartosCompletos = grupoA.length === 4 && grupoB.length === 4;

    if (!cuartosCompletos && !gruposConfirmados) {
        contenedor.innerHTML = `
            <p class="mensaje">
                Todavía no hay suficientes datos para proyectar los cuartos de final.
            </p>
        `;
        return;
    }

    contenedor.innerHTML = `
        <p class="estadoCuadro">
            ${gruposConfirmados
                ? "CLASIFICACIÓN CONFIRMADA"
                : "CRUCES PROYECTADOS SEGÚN LAS POSICIONES ACTUALES"
            }
        </p>

        <div class="cuadroTorneo">

            <section class="columnaCuadro cuartos">
    <h4>CUARTOS DE FINAL</h4>

    <div class="grupoCuartos">
        ${[0, 3].map(indice =>
            crearTarjeta(
                ["C1", "C2", "C3", "C4"][indice],
                `CUARTOS · ${["C1", "C2", "C3", "C4"][indice]}`,
                cuartos[indice].partido,
                cuartos[indice].local,
                cuartos[indice].visitante,
                !cuartos[indice].partido
            )
        ).join("")}
    </div>

    <div class="grupoCuartos">
        ${[1, 2].map(indice =>
            crearTarjeta(
                ["C1", "C2", "C3", "C4"][indice],
                `CUARTOS · ${["C1", "C2", "C3", "C4"][indice]}`,
                cuartos[indice].partido,
                cuartos[indice].local,
                cuartos[indice].visitante,
                !cuartos[indice].partido
            )
        ).join("")}
    </div>
</section>

            <section class="columnaCuadro semifinales">
    <h4>SEMIFINALES</h4>

    <div class="grupoSemifinal">
        ${crearTarjeta(
            semifinales[0].orden,
            semifinales[0].titulo,
            semifinales[0].partido,
            semifinales[0].local,
            semifinales[0].visitante
        )}
    </div>

    <div class="grupoSemifinal">
        ${crearTarjeta(
            semifinales[1].orden,
            semifinales[1].titulo,
            semifinales[1].partido,
            semifinales[1].local,
            semifinales[1].visitante
        )}
    </div>
</section>
            <section class="columnaCuadro final">
                <h4>GRAN FINAL</h4>
                ${crearTarjeta(
                    "F1",
                    "FINAL",
                    partidoFinal,
                    finalLocal,
                    finalVisitante
                )}

                ${campeon ? `
                    <div class="campeonLiga">
                        <span>CAMPEÓN LIGA D91</span>
                        <img src="${campeon.escudo}" alt="">
                        <strong>${campeon.participante || campeon.nombre}</strong>
                        <span>¡FELICITACIONES!</span>
                    </div>
                ` : ""}
            </section>

        </div>
    `;
}
