"use client";

// VISTA: documentos de un inquilino

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Plus, Trash2, ArrowLeft, FileText, ExternalLink } from "lucide-react";
import {
  listarDocumentosDeInquilino, crearDocumento, eliminarDocumento,
  type DatosDocumento,
} from "../../controllers/documentos.controller";
import { listarInquilinos } from "../../controllers/inquilinos.controller";
import { fechaCorta, estaVencida } from "../../lib/fechas";
import { Boton, Campo, Modal, Aviso, Vacio, Etiqueta } from "../componentes/ui";

const FORMULARIO_VACIO: DatosDocumento = { titulo: "", tipo: "", url: "", vence: "" };

export default function DocumentosInquilinoView() {
  const params = useParams();
  const inquilinoId = String(params?.id ?? "");

  const [nombreInquilino, setNombreInquilino] = useState("");
  const [documentos, setDocumentos] = useState<Awaited<ReturnType<typeof listarDocumentosDeInquilino>>>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState<DatosDocumento>(FORMULARIO_VACIO);
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    try {
      const [inquilinos, docs] = await Promise.all([
        listarInquilinos(),
        listarDocumentosDeInquilino(inquilinoId),
      ]);
      setNombreInquilino(inquilinos.find((i) => i.id === inquilinoId)?.nombre ?? "");
      setDocumentos(docs);
    } catch (e) {
      setErrorCarga(e instanceof Error ? e.message : "Error al cargar");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => { cargar(); }, [inquilinoId]);

  async function guardar() {
    setGuardando(true);
    setMensaje("");
    const error = await crearDocumento(inquilinoId, form);
    setGuardando(false);
    if (error === "") {
      setModalAbierto(false);
      setForm(FORMULARIO_VACIO);
      cargar();
    } else {
      setMensaje(error);
    }
  }

  async function eliminar(d: (typeof documentos)[number]) {
    if (!confirm(`¿Eliminar el documento "${d.titulo}"?`)) return;
    const error = await eliminarDocumento(d.id, d.titulo);
    if (error !== "") alert(error);
    cargar();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/inquilinos" className="mb-1 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800">
            <ArrowLeft className="h-4 w-4" /> Volver a inquilinos
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Documentos {nombreInquilino && `de ${nombreInquilino}`}
          </h1>
          <p className="text-sm text-slate-500">Contratos, identificaciones y permisos</p>
        </div>
        <Boton onClick={() => { setForm(FORMULARIO_VACIO); setMensaje(""); setModalAbierto(true); }}>
          <Plus className="h-4 w-4" /> Agregar documento
        </Boton>
      </div>

      {errorCarga !== "" && <Aviso tipo="error" mensaje={errorCarga} />}

      {cargando ? (
        <p className="py-12 text-center text-sm text-slate-500">Cargando…</p>
      ) : documentos.length === 0 ? (
        <Vacio mensaje="Este inquilino no tiene documentos aún." />
      ) : (
        <div className="space-y-3">
          {documentos.map((d) => (
            <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                  <FileText className="h-5 w-5 text-slate-500" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900">{d.titulo}</p>
                    {d.tipo && <Etiqueta texto={d.tipo} color="azul" />}
                    {d.vence && (
                      <Etiqueta
                        texto={estaVencida(d.vence) ? `Venció ${fechaCorta(d.vence)}` : `Vence ${fechaCorta(d.vence)}`}
                        color={estaVencida(d.vence) ? "rojo" : "gris"}
                      />
                    )}
                  </div>
                  {d.url && (
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-sm text-sky-600 hover:underline">
                      Ver archivo <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
              <button onClick={() => eliminar(d)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal titulo="Agregar documento" abierto={modalAbierto} onCerrar={() => setModalAbierto(false)}>
        <div className="space-y-4">
          <Aviso tipo="error" mensaje={mensaje} />
          <Campo etiqueta="Título" value={form.titulo} onChange={(v) => setForm({ ...form, titulo: v })} requerido placeholder="Ej. Contrato firmado" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Tipo" value={form.tipo} onChange={(v) => setForm({ ...form, tipo: v })} placeholder="Ej. Contrato, ID" />
            <Campo etiqueta="Vence" value={form.vence} onChange={(v) => setForm({ ...form, vence: v })} tipo="date" />
          </div>
          <Campo etiqueta="Enlace del archivo" value={form.url} onChange={(v) => setForm({ ...form, url: v })} tipo="url" placeholder="https://…" />
          <div className="flex justify-end gap-2 pt-2">
            <Boton variante="secundario" onClick={() => setModalAbierto(false)}>Cancelar</Boton>
            <Boton onClick={guardar} disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</Boton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
