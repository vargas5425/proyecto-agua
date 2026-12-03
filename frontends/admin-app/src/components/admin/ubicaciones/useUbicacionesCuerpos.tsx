import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  actualizarComunidad,
  actualizarCuerpoAgua,
  actualizarDepartamento,
  actualizarMunicipio,
  crearComunidad,
  crearCuerpoAgua,
  crearDepartamento,
  crearMunicipio,
  listarComunidades,
  listarCuerposAguaAdmin,
  listarDepartamentos,
  listarMunicipios,
  subirArchivosMultimedia,
} from '../../../services/adminApi';
import type {
  Comunidad,
  CuerpoDeAgua,
  Departamento,
  MedioAdjunto,
  Municipio,
  TipoCuerpoAgua,
} from '../../../services/adminApi';

interface UseUbicacionesCuerposParams {
  onSeleccionarCuerpoAgua: (cuerpoId: string) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function useUbicacionesCuerpos({
  onSeleccionarCuerpoAgua,
  onSuccess,
  onError,
}: UseUbicacionesCuerposParams) {
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [comunidades, setComunidades] = useState<Comunidad[]>([]);
  const [cuerpos, setCuerpos] = useState<CuerpoDeAgua[]>([]);

  // Departamento
  const [depNombre, setDepNombre] = useState('');
  const [editDepId, setEditDepId] = useState<string | null>(null);
  const [editDepNombre, setEditDepNombre] = useState('');

  // Municipio
  const [munDepId, setMunDepId] = useState('');
  const [munNombre, setMunNombre] = useState('');
  const [editMunId, setEditMunId] = useState<string | null>(null);
  const [editMunDepId, setEditMunDepId] = useState('');
  const [editMunNombre, setEditMunNombre] = useState('');

  // Comunidad
  const [comMunId, setComMunId] = useState('');
  const [comNombre, setComNombre] = useState('');
  const [editComId, setEditComId] = useState<string | null>(null);
  const [editComMunId, setEditComMunId] = useState('');
  const [editComNombre, setEditComNombre] = useState('');

  // Cuerpo de agua
  const [editCuerpoId, setEditCuerpoId] = useState<string | null>(null);
  const [cuerpoComId, setCuerpoComId] = useState('');
  const [cuerpoNombre, setCuerpoNombre] = useState('');
  const [cuerpoTipo, setCuerpoTipo] = useState<TipoCuerpoAgua>('RIO');
  const [cuerpoLat, setCuerpoLat] = useState('-17.7833');
  const [cuerpoLng, setCuerpoLng] = useState('-63.1821');
  const [cuerpoDescMedia, setCuerpoDescMedia] = useState('Vista del cuerpo de agua');
  const [cuerpoArchivos, setCuerpoArchivos] = useState<FileList | null>(null);
  const [cuerpoGaleriaActual, setCuerpoGaleriaActual] = useState<MedioAdjunto[]>([]);
  const [guardandoCuerpo, setGuardandoCuerpo] = useState(false);

  const cargarTodo = useCallback(async () => {
    try {
      const [deps, muns, coms, cbos] = await Promise.all([
        listarDepartamentos(),
        listarMunicipios(),
        listarComunidades(),
        listarCuerposAguaAdmin(),
      ]);
      setDepartamentos(deps);
      setMunicipios(muns);
      setComunidades(coms);
      setCuerpos(cbos);

      setMunDepId((prev) => prev || deps[0]?.id || '');
      setComMunId((prev) => prev || muns[0]?.id || '');
      setCuerpoComId((prev) => prev || coms[0]?.id || '');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al cargar localidades y cuerpos de agua');
    }
  }, [onError]);

  useEffect(() => {
    let cancelado = false;
    Promise.all([
      listarDepartamentos(),
      listarMunicipios(),
      listarComunidades(),
      listarCuerposAguaAdmin(),
    ])
      .then(([deps, muns, coms, cbos]) => {
        if (cancelado) return;
        setDepartamentos(deps);
        setMunicipios(muns);
        setComunidades(coms);
        setCuerpos(cbos);
        setMunDepId((prev) => prev || deps[0]?.id || '');
        setComMunId((prev) => prev || muns[0]?.id || '');
        setCuerpoComId((prev) => prev || coms[0]?.id || '');
      })
      .catch((err) => {
        if (!cancelado) {
          onError(err instanceof Error ? err.message : 'Error al cargar localidades');
        }
      });

    return () => {
      cancelado = true;
    };
  }, [onError]);

  // Handlers Departamento
  const handleCrearDepartamento = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await crearDepartamento(depNombre);
      setDepNombre('');
      onSuccess('Departamento creado correctamente.');
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al crear departamento');
    }
  };

  const handleGuardarDepartamento = async (e: FormEvent) => {
    e.preventDefault();
    if (!editDepId) return;
    try {
      await actualizarDepartamento(editDepId, editDepNombre);
      setEditDepId(null);
      onSuccess('Departamento actualizado.');
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al actualizar departamento');
    }
  };

  // Handlers Municipio
  const handleCrearMunicipio = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await crearMunicipio(munDepId, munNombre);
      setMunNombre('');
      onSuccess('Municipio creado correctamente.');
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al crear municipio');
    }
  };

  const handleGuardarMunicipio = async (e: FormEvent) => {
    e.preventDefault();
    if (!editMunId) return;
    try {
      await actualizarMunicipio(editMunId, editMunDepId, editMunNombre);
      setEditMunId(null);
      onSuccess('Municipio actualizado.');
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al actualizar municipio');
    }
  };

  // Handlers Comunidad
  const handleCrearComunidad = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await crearComunidad(comMunId, comNombre);
      setComNombre('');
      onSuccess('Comunidad creada correctamente.');
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al crear comunidad');
    }
  };

  const handleGuardarComunidad = async (e: FormEvent) => {
    e.preventDefault();
    if (!editComId) return;
    try {
      await actualizarComunidad(editComId, editComMunId, editComNombre);
      setEditComId(null);
      onSuccess('Comunidad actualizada.');
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al actualizar comunidad');
    }
  };

  // Handlers Cuerpo de agua
  const limpiarFormCuerpo = () => {
    setEditCuerpoId(null);
    setCuerpoNombre('');
    setCuerpoTipo('RIO');
    setCuerpoLat('-17.7833');
    setCuerpoLng('-63.1821');
    setCuerpoArchivos(null);
    setCuerpoGaleriaActual([]);
  };

  const iniciarEdicionCuerpo = (cuerpo: CuerpoDeAgua) => {
    setEditCuerpoId(cuerpo.id);
    setCuerpoComId(cuerpo.comunidadId);
    setCuerpoNombre(cuerpo.nombre);
    setCuerpoTipo(cuerpo.tipo);
    setCuerpoLat(String(cuerpo.latitud));
    setCuerpoLng(String(cuerpo.longitud));
    setCuerpoGaleriaActual(cuerpo.galeria ?? []);
    setCuerpoArchivos(null);
  };

  const handleSubmitCuerpo = async (e: FormEvent) => {
    e.preventDefault();
    setGuardandoCuerpo(true);
    try {
      let nuevosMedios: MedioAdjunto[] = [];
      if (cuerpoArchivos && cuerpoArchivos.length > 0) {
        const subidos = await subirArchivosMultimedia(cuerpoArchivos);
        nuevosMedios = subidos.map((a) => ({
          id: a.id,
          url: a.url,
          tipo: a.tipo,
          descripcion: cuerpoDescMedia.trim() || a.nombreOriginal,
        }));
      }

      const galeriaFinal = [...cuerpoGaleriaActual, ...nuevosMedios];
      const payload = {
        comunidadId: cuerpoComId,
        nombre: cuerpoNombre,
        tipo: cuerpoTipo,
        latitud: Number(cuerpoLat),
        longitud: Number(cuerpoLng),
        galeria: galeriaFinal,
      };

      if (editCuerpoId) {
        const actualizado = await actualizarCuerpoAgua(editCuerpoId, payload);
        onSeleccionarCuerpoAgua(actualizado.id);
        onSuccess(`Cuerpo de agua "${actualizado.nombre}" actualizado.`);
      } else {
        const creado = await crearCuerpoAgua(payload);
        onSeleccionarCuerpoAgua(creado.id);
        onSuccess(`Cuerpo de agua "${creado.nombre}" creado (ID: ${creado.id}).`);
      }

      limpiarFormCuerpo();
      await cargarTodo();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al guardar cuerpo de agua');
    } finally {
      setGuardandoCuerpo(false);
    }
  };

  const nombreDepPorId = (id: string) =>
    departamentos.find((d) => d.id === id)?.nombre ?? id;
  const nombreMunPorId = (id: string) =>
    municipios.find((m) => m.id === id)?.nombre ?? id;
  const nombreComPorId = (id: string) =>
    comunidades.find((c) => c.id === id)?.nombre ?? id;

  return {
    departamentos,
    municipios,
    comunidades,
    cuerpos,
    depNombre,
    setDepNombre,
    editDepId,
    setEditDepId,
    editDepNombre,
    setEditDepNombre,
    munDepId,
    setMunDepId,
    munNombre,
    setMunNombre,
    editMunId,
    setEditMunId,
    editMunDepId,
    setEditMunDepId,
    editMunNombre,
    setEditMunNombre,
    comMunId,
    setComMunId,
    comNombre,
    setComNombre,
    editComId,
    setEditComId,
    editComMunId,
    setEditComMunId,
    editComNombre,
    setEditComNombre,
    editCuerpoId,
    cuerpoComId,
    setCuerpoComId,
    cuerpoNombre,
    setCuerpoNombre,
    cuerpoTipo,
    setCuerpoTipo,
    cuerpoLat,
    setCuerpoLat,
    cuerpoLng,
    setCuerpoLng,
    cuerpoDescMedia,
    setCuerpoDescMedia,
    setCuerpoArchivos,
    cuerpoGaleriaActual,
    setCuerpoGaleriaActual,
    guardandoCuerpo,
    handleCrearDepartamento,
    handleGuardarDepartamento,
    handleCrearMunicipio,
    handleGuardarMunicipio,
    handleCrearComunidad,
    handleGuardarComunidad,
    limpiarFormCuerpo,
    iniciarEdicionCuerpo,
    handleSubmitCuerpo,
    nombreDepPorId,
    nombreMunPorId,
    nombreComPorId,
    onSeleccionarCuerpoAgua,
  };
}