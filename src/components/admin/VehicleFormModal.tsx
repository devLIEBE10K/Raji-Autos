import React, { useState } from 'react';
import { ArrowUp, Plus, Trash2, Upload, X } from 'lucide-react';
import { createVehicle, updateVehicle, uploadVehicleImages } from '../../lib/api';
import { Vehicle, VehicleStatus } from '../../types';

interface VehicleFormModalProps {
  token: string;
  initialVehicle?: Vehicle | null;
  onClose: () => void;
  onSaved: () => void;
}

export function VehicleFormModal({
  token,
  initialVehicle,
  onClose,
  onSaved,
}: VehicleFormModalProps) {
  const isEdit = Boolean(initialVehicle);

  const [name, setName] = useState(initialVehicle?.name || '');
  const [brand, setBrand] = useState(initialVehicle?.brand || '');
  const [model, setModel] = useState(initialVehicle?.model || '');
  const [year, setYear] = useState(String(initialVehicle?.year || 2025));
  const [price, setPrice] = useState(String(initialVehicle?.price || ''));
  const [mileage, setMileage] = useState(String(initialVehicle?.mileage || '0'));
  const [transmission, setTransmission] = useState(
    initialVehicle?.transmission || '8-Speed Automatic'
  );
  const [fuelType, setFuelType] = useState(initialVehicle?.fuel_type || 'Petrol');
  const [bodyType, setBodyType] = useState(initialVehicle?.body_type || 'Sports Car');
  const [condition, setCondition] = useState(initialVehicle?.condition || 'Brand New');
  const [exteriorColor, setExteriorColor] = useState(
    initialVehicle?.exterior_color || 'Obsidian Black'
  );
  const [interiorColor, setInteriorColor] = useState(
    initialVehicle?.interior_color || 'Black Semi-Aniline Leather'
  );
  const [engine, setEngine] = useState(initialVehicle?.engine || '4.0L Twin-Turbo V8');
  const [horsepower, setHorsepower] = useState(String(initialVehicle?.horsepower || '600'));
  const [drivetrain, setDrivetrain] = useState(initialVehicle?.drivetrain || 'All-Wheel Drive');
  const [vin, setVin] = useState(initialVehicle?.vin || '');
  const [status, setStatus] = useState<VehicleStatus>(initialVehicle?.status || 'available');
  const [isFeatured, setIsFeatured] = useState(Boolean(initialVehicle?.is_featured));
  const [isNewArrival, setIsNewArrival] = useState(Boolean(initialVehicle?.is_new_arrival ?? true));
  const [description, setDescription] = useState(initialVehicle?.description || '');
  const [featuresText, setFeaturesText] = useState(
    (initialVehicle?.features || []).join('\n')
  );
  const [images, setImages] = useState<string[]>(initialVehicle?.images || []);
  const [manualImageUrl, setManualImageUrl] = useState('');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const urls = await uploadVehicleImages(token, Array.from(files));
      setImages((prev) => [...prev, ...urls]);
    } catch (err: any) {
      setError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  function addManualUrl() {
    const clean = manualImageUrl.trim();
    if (!clean) return;
    if (!clean.startsWith('/') && !clean.startsWith('https://') && !clean.startsWith('http://')) {
      setError('Image path must start with / or https://');
      return;
    }
    setImages((prev) => [...prev, clean]);
    setManualImageUrl('');
  }

  function promoteImage(index: number) {
    if (index === 0) return;
    setImages((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(index, 1);
      copy.unshift(picked);
      return copy;
    });
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      name,
      brand,
      model,
      year: Number(year),
      price: Number(price),
      mileage: Number(mileage),
      transmission,
      fuel_type: fuelType,
      body_type: bodyType,
      condition,
      exterior_color: exteriorColor,
      interior_color: interiorColor,
      engine,
      horsepower: Number(horsepower),
      drivetrain,
      vin,
      status,
      is_featured: isFeatured,
      is_new_arrival: isNewArrival,
      description,
      features: featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      images,
    };

    try {
      if (isEdit && initialVehicle) {
        await updateVehicle(token, initialVehicle.id, payload);
      } else {
        await createVehicle(token, payload);
      }
      onSaved();
    } catch (err: any) {
      setError(err.message || 'Failed to save vehicle.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#09090B]/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? 'Edit Vehicle' : 'Add Vehicle'}
    >
      <div className="bg-white border border-zinc-200 w-full max-w-4xl max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#09090B]">
              {isEdit ? `Edit: ${initialVehicle?.name}` : 'Add New Vehicle'}
            </h2>
            <p className="text-xs text-zinc-500">
              Updates sync live to the public RAJI AUTOS showroom.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-zinc-500 hover:text-[#09090B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6 flex-1">
          {/* Photography Uploader */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Vehicle Photographs ({images.length})
            </label>

            <div className="border border-dashed border-zinc-300 bg-[#F8F8F7] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-zinc-600">
                Upload high-resolution JPG, PNG, or WebP images (multiple files supported).
              </div>
              <label className="px-4 py-2.5 bg-[#09090B] text-white text-xs font-semibold cursor-pointer hover:bg-zinc-800 inline-flex items-center gap-2 shrink-0">
                <Upload className="w-3.5 h-3.5 text-[#B6FF2E]" />
                {uploading ? 'Uploading...' : 'Upload Photos'}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                placeholder="Or paste image path (/uploads/... or https://...)"
                className="flex-1 border border-zinc-300 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={addManualUrl}
                className="px-4 py-2 border border-zinc-300 text-xs font-semibold hover:border-[#09090B] inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add URL
              </button>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {images.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="border border-zinc-200 bg-zinc-50 p-1.5 space-y-1.5">
                    <div className="aspect-[4/3] overflow-hidden bg-zinc-900">
                      <img
                        src={url}
                        alt={`Upload ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono text-zinc-500">
                        {idx === 0 ? 'Primary' : `#${idx + 1}`}
                      </span>
                      <div className="flex items-center gap-1">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => promoteImage(idx)}
                            title="Make primary photo"
                            className="p-1 text-zinc-600 hover:text-[#09090B]"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          title="Remove photo"
                          className="p-1 text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Core Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-700 mb-1">Display Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Porsche 911 GT3 RS Weissach"
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Year *</label>
              <input
                type="number"
                required
                min={1950}
                max={2030}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full border border-zinc-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Brand *</label>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Porsche"
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Model *</label>
              <input
                type="text"
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="911 GT3 RS"
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Price (NGN) *</label>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="495000000"
                className="w-full border border-zinc-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Body Type</label>
              <select
                value={bodyType}
                onChange={(e) => setBodyType(e.target.value)}
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              >
                <option value="Sports Car">Sports Car</option>
                <option value="SUV">SUV</option>
                <option value="Coupe">Coupe</option>
                <option value="Sedan">Sedan</option>
                <option value="Exotic">Exotic</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              >
                <option value="Brand New">Brand New</option>
                <option value="Collector Grade">Collector Grade</option>
                <option value="Certified Pre-Owned">Certified Pre-Owned</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Availability</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as VehicleStatus)}
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              >
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Mileage (km)</label>
              <input
                type="number"
                min={0}
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                className="w-full border border-zinc-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Transmission</label>
              <input
                type="text"
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Fuel Type</label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              >
                <option value="Petrol">Petrol</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Electric">Electric</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Engine</label>
              <input
                type="text"
                value={engine}
                onChange={(e) => setEngine(e.target.value)}
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Horsepower</label>
              <input
                type="number"
                min={0}
                value={horsepower}
                onChange={(e) => setHorsepower(e.target.value)}
                className="w-full border border-zinc-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Drivetrain</label>
              <input
                type="text"
                value={drivetrain}
                onChange={(e) => setDrivetrain(e.target.value)}
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Exterior Color</label>
              <input
                type="text"
                value={exteriorColor}
                onChange={(e) => setExteriorColor(e.target.value)}
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Interior Color</label>
              <input
                type="text"
                value={interiorColor}
                onChange={(e) => setInteriorColor(e.target.value)}
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">VIN / Chassis</label>
              <input
                type="text"
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                placeholder="Auto-generated if blank"
                className="w-full border border-zinc-300 px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-6 py-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#09090B] cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#09090B]"
              />
              Featured on Homepage
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#09090B] cursor-pointer">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
                className="w-4 h-4 accent-[#09090B]"
              />
              Mark as New Arrival
            </label>
          </div>

          {/* Narrative & Features */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Dossier Description
              </label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe specification, provenance, paint protection, and service history..."
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Features &amp; Equipment (one per line)
              </label>
              <textarea
                rows={5}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder={'Carbon Ceramic Brakes\nFront Axle Lift\nBurmester 3D Audio'}
                className="w-full border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">{error}</p>
          )}

          <div className="pt-4 border-t border-zinc-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-zinc-300 text-xs font-semibold text-zinc-700 hover:border-[#09090B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-6 py-2.5 bg-[#B6FF2E] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#A3EB1C] disabled:opacity-60"
            >
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
