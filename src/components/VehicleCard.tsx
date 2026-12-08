import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { formatCurrency, formatNumber } from '../lib/api';
import { Vehicle } from '../types';
import { ShowroomImage } from './ShowroomImage';

interface VehicleCardProps {
  vehicle: Vehicle;
  layout?: 'grid' | 'list';
}

export function VehicleCard({ vehicle, layout = 'grid' }: VehicleCardProps) {
  const primaryImage = vehicle.images[0];
  const isSold = vehicle.status === 'sold';
  const isReserved = vehicle.status === 'reserved';

  if (layout === 'list') {
    return (
      <Link
        to={`/inventory/${vehicle.slug}`}
        className="group grid grid-cols-1 md:grid-cols-12 border border-zinc-200 bg-white hover:border-zinc-900 transition-colors duration-200"
      >
        <div className="md:col-span-5 relative overflow-hidden">
          <ShowroomImage
            src={primaryImage}
            alt={`${vehicle.year} ${vehicle.name}`}
            aspectClass="aspect-[4/3] md:h-full"
            className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          />
        </div>
        <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-4 text-xs text-zinc-500 mb-2">
              <div className="flex items-center gap-2">
                <span className="font-mono tabular-nums">{vehicle.year}</span>
                <span aria-hidden="true">·</span>
                <span>{vehicle.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{vehicle.body_type}</span>
              </div>
              {(isSold || isReserved) && (
                <span
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    isSold ? 'text-zinc-900' : 'text-[#3F6212]'
                  }`}
                >
                  {isSold ? 'Sold' : 'Reserved'}
                </span>
              )}
            </div>
            <h3 className="font-display text-2xl md:text-3xl font-semibold text-[#09090B] tracking-tight mb-3">
              {vehicle.name}
            </h3>
            <p className="text-sm text-zinc-600 line-clamp-2 leading-relaxed">
              {vehicle.description}
            </p>
          </div>

          <div className="pt-5 border-t border-zinc-100 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
              <span className="font-mono tabular-nums">{formatNumber(vehicle.mileage)} km</span>
              <span aria-hidden="true">·</span>
              <span>{vehicle.transmission}</span>
              <span aria-hidden="true">·</span>
              <span>{vehicle.fuel_type}</span>
              <span aria-hidden="true">·</span>
              <span>{vehicle.condition}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono text-lg font-medium text-[#09090B] tabular-nums">
                {formatCurrency(vehicle.price)}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#09090B] group-hover:text-[#3F6212] transition-colors whitespace-nowrap">
                View Dossier
                <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/inventory/${vehicle.slug}`}
      className="group flex flex-col bg-white border border-zinc-200/90 hover:border-[#09090B] transition-all duration-200 hover:-translate-y-0.5"
    >
      <div className="relative overflow-hidden">
        <ShowroomImage
          src={primaryImage}
          alt={`${vehicle.year} ${vehicle.name}`}
          aspectClass="aspect-[4/3]"
          className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
        {(isSold || isReserved) && (
          <div className="absolute top-3 right-3 bg-[#09090B]/90 backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase text-white">
            {isSold ? 'Sold' : 'Reserved'}
          </div>
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1.5">
            <span className="font-mono tabular-nums">{vehicle.year}</span>
            <span aria-hidden="true">·</span>
            <span>{vehicle.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{vehicle.body_type}</span>
          </div>
          <h3 className="text-lg font-semibold text-[#09090B] tracking-tight leading-snug group-hover:text-[#3F6212] transition-colors">
            {vehicle.name}
          </h3>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
            <span className="font-mono tabular-nums">{formatNumber(vehicle.mileage)} km</span>
            <span aria-hidden="true">·</span>
            <span>{vehicle.transmission}</span>
            <span aria-hidden="true">·</span>
            <span>{vehicle.fuel_type}</span>
            <span aria-hidden="true">·</span>
            <span>{vehicle.condition}</span>
          </div>

          <div className="pt-3.5 border-t border-zinc-100 flex items-center justify-between gap-3">
            <span className="font-mono text-base font-medium text-[#09090B] tabular-nums">
              {formatCurrency(vehicle.price)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#09090B] whitespace-nowrap">
              Inspect
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
