import React, { useState, useMemo } from 'react';
import { InventoryItem, BaseUnitMeasure } from '../../types';
import { useAurora } from '../../context/AuroraContext';
import { Boxes, X, Scale, DollarSign, Building } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/audio';

interface NewInventoryItemModalProps {
  item?: InventoryItem | null;
  onClose: () => void;
}

const UNIT_OPTIONS = [
  { unit: 'kg', label: 'Kilogramos (kg)', type: 'masa', subUnit: 'g', factor: 1000 },
  { unit: 'g', label: 'Gramos (g)', type: 'masa', subUnit: 'g', factor: 1 },
  { unit: 'L', label: 'Litros (L)', type: 'volumen', subUnit: 'ml', factor: 1000 },
  { unit: 'ml', label: 'Mililitros (ml)', type: 'volumen', subUnit: 'ml', factor: 1 },
  { unit: 'un', label: 'Unidades (un)', type: 'conteo', subUnit: 'un', factor: 1 },
  { unit: 'paquete', label: 'Paquetes / Cajas', type: 'conteo', subUnit: 'paquete', factor: 1 }
];

export const NewInventoryItemModal: React.FC<NewInventoryItemModalProps> = ({
  item,
  onClose
}) => {
  const { addInventoryItem, updateInventoryItem, suppliers } = useAurora();

  const [name, setName] = useState(item?.name || '');
  const [category, setCategory] = useState(item?.category || 'Carnes');
  const [unit, setUnit] = useState<BaseUnitMeasure>(item?.unit || 'kg');
  const [currentStock, setCurrentStock] = useState<number>(item?.currentStock || 10);
  const [minimumStock, setMinimumStock] = useState<number>(item?.minimumStock || 5);
  const [unitCost, setUnitCost] = useState<number>(item?.unitCost || 0);
  const [supplierId, setSupplierId] = useState<string>(item?.supplierId || (suppliers[0]?.id || ''));

  // Calculate cost per base gram/ml/unit
  const costBreakdown = useMemo(() => {
    const selectedUnitOpt = UNIT_OPTIONS.find(u => u.unit === unit);
    if (!selectedUnitOpt || unitCost <= 0) {
      return { costPerGramOrUnit: unitCost, label: `$${unitCost} / ${unit}` };
    }

    if (unit === 'kg') {
      const perGram = Number((unitCost / 1000).toFixed(2));
      return { costPerGramOrUnit: perGram, label: `$${perGram} COP por gramo (g)` };
    }
    if (unit === 'L') {
      const perMl = Number((unitCost / 1000).toFixed(2));
      return { costPerGramOrUnit: perMl, label: `$${perMl} COP por mililitro (ml)` };
    }
    return { costPerGramOrUnit: unitCost, label: `$${unitCost.toLocaleString('es-CO')} COP por unidad` };
  }, [unit, unitCost]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || unitCost <= 0) return;

    const unitOpt = UNIT_OPTIONS.find(u => u.unit === unit);

    if (item) {
      updateInventoryItem(item.id, {
        name: name.trim(),
        category,
        unit,
        unitMeasureType: unitOpt?.type as any,
        currentStock,
        minimumStock,
        unitCost,
        costPerGramOrUnit: costBreakdown.costPerGramOrUnit,
        supplierId: supplierId || undefined
      });
    } else {
      addInventoryItem({
        name: name.trim(),
        category,
        unit,
        unitMeasureType: unitOpt?.type as any,
        currentStock,
        minimumStock,
        unitCost,
        costPerGramOrUnit: costBreakdown.costPerGramOrUnit,
        supplierId: supplierId || undefined
      });
    }

    sounds.playKitchenChime();
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.6 }
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-[#5D8AA8] w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#D9784D] text-white">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white font-['Outfit'] leading-tight">
                {item ? 'Editar Insumo de Bodega' : 'Registrar Nuevo Insumo / Materia Prima'}
              </h3>
              <p className="text-xs text-[#EBE6D8]/80">
                Configuración multi-unidad (Masa, Volumen, Conteo) y costeo por gramo
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="text-xs font-bold text-[#0E4D82] block mb-1">
              Nombre del Insumo / Materia Prima *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Ej: Lomo Fino de Res / Aceite de Oliva / Queso Mozzarella"
              className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs text-[#0E4D82] focus:border-[#D9784D] outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Categoría *
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-[#0E4D82] font-semibold outline-none"
              >
                <option value="Carnes">Carnes y Proteínas</option>
                <option value="Lácteos">Lácteos y Quesos</option>
                <option value="Vegetales">Frutas y Vegetales</option>
                <option value="Abarrotes">Abarrotes y Granos</option>
                <option value="Panadería">Panadería</option>
                <option value="Bebidas">Bebidas & Licores</option>
                <option value="Aseo">Aseo y Desinfección</option>
                <option value="Empaques">Empaques y Desechables</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Unidad de Medida Base *
              </label>
              <select
                value={unit}
                onChange={e => setUnit(e.target.value as BaseUnitMeasure)}
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-[#0E4D82] font-semibold outline-none"
              >
                <optgroup label="Masa / Gramaje">
                  <option value="kg">Kilogramos (kg)</option>
                  <option value="g">Gramos (g)</option>
                </optgroup>
                <optgroup label="Volumen">
                  <option value="L">Litros (L)</option>
                  <option value="ml">Mililitros (ml)</option>
                </optgroup>
                <optgroup label="Conteo / Unidades">
                  <option value="un">Unidades (un)</option>
                  <option value="paquete">Paquetes / Cajas</option>
                </optgroup>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Costo Unitario de Compra ($ COP) *
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={unitCost || ''}
                onChange={e => setUnitCost(Number(e.target.value))}
                placeholder="0"
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl font-mono text-sm font-bold text-[#0E4D82] focus:border-[#D9784D] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Proveedor Habitual
              </label>
              <select
                value={supplierId}
                onChange={e => setSupplierId(e.target.value)}
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl text-xs bg-white text-[#0E4D82] outline-none"
              >
                <option value="">-- Sin proveedor fijo --</option>
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.category || 'Insumos'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Live Cost Breakdown Display */}
          <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-emerald-700" />
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-900 block">
                  Costo Calculado para Fichas Técnicas (Escandallo):
                </span>
                <span className="text-xs font-black text-emerald-800 font-mono">
                  {costBreakdown.label}
                </span>
              </div>
            </div>
            <span className="text-[10px] text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full font-bold">
              Base POS
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Stock Inicial en Bodega ({unit}) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={currentStock}
                onChange={e => setCurrentStock(Number(e.target.value))}
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl font-mono text-xs text-[#0E4D82] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#0E4D82] block mb-1">
                Stock Mínimo de Alerta ({unit}) *
              </label>
              <input
                type="number"
                min="0.1"
                step="0.01"
                required
                value={minimumStock}
                onChange={e => setMinimumStock(Number(e.target.value))}
                className="w-full p-2.5 border border-[#5D8AA8]/40 rounded-xl font-mono text-xs text-[#0E4D82] outline-none"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#5D8AA8]/20">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#C26338] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              {item ? 'Guardar Insumo' : 'Crear Insumo en Bodega'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
