import React, {useState} from 'react';
import {Heart, MapPin, MessageSquarePlus, Star} from 'lucide-react';
import type {Cafe} from '../types/cafe';
import {formatDistance, formatPriceTier} from '../services/cafeService';

interface CafeCardProps {
  cafe: Cafe;
  index: number;
  isSelected: boolean;
  isFavorite: boolean;
  onSelect: (cafeId: string) => void;
  onToggleFavorite: (cafe: Cafe) => void;
  onAddReview: (cafeId: string, text: string, author: string, rating: number) => void;
}

export const CafeCard: React.FC<CafeCardProps> = ({
  cafe,
  index,
  isSelected,
  isFavorite,
  onSelect,
  onToggleFavorite,
  onAddReview,
}) => {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  const priceTier = formatPriceTier(cafe.price);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    onAddReview(cafe.id, reviewText, reviewAuthor, reviewRating);
    setReviewText('');
    setReviewAuthor('');
    setReviewRating(5);
    setShowReviewForm(false);
  };

  return (
    <article
      id={`cafe-card-${cafe.id}`}
      tabIndex={0}
      onClick={() => onSelect(cafe.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(cafe.id);
        }
      }}
      style={{animationDelay: `${Math.min(index * 45, 320)}ms`}}
      aria-label={`Cafetería ${cafe.name}, a ${formatDistance(cafe.distance)}`}
      className={`animate-card-enter group rounded-[8px] border p-4 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] hover:-translate-y-0.5 hover:bg-[#2a2a2a] ${
        isSelected
          ? 'border-[#6c5ce7] bg-[#1e1e1e]'
          : 'border-[#333333] bg-[#161616]'
      }`}
    >
      {/* Top row: Name + Rating + Favorite */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold leading-snug text-[#f5f5f5] break-words">
            {cafe.name}
          </h3>

          {/* Address, distance & price line */}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#a0a0a0]">
            <span className="inline-flex items-center gap-1 min-w-0">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#6c5ce7]" aria-hidden="true" />
              <span className="truncate max-w-[230px] sm:max-w-[300px]">{cafe.address}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#f5f5f5] tabular-nums">
              {formatDistance(cafe.distance)}
            </span>
            {priceTier && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className="font-medium text-[#f5f5f5] tabular-nums"
                  aria-label={`Nivel de precio ${priceTier.length} de 4`}
                >
                  {priceTier}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {cafe.rating5 !== null ? (
            <div
              className="flex items-center gap-1.5 pr-1"
              aria-label={`Valoración promedio ${cafe.rating5.toFixed(1)} de 5 estrellas`}
            >
              <Star
                className="h-6 w-6 fill-[#6c5ce7] text-[#6c5ce7] transition-transform duration-150 group-hover:scale-110"
                aria-hidden="true"
              />
              <span className="text-base font-semibold text-[#f5f5f5] tabular-nums">
                {cafe.rating5.toFixed(1)}
              </span>
            </div>
          ) : (
            <div
              className="flex items-center gap-1 pr-1"
              aria-label="Sin valoración numérica disponible"
            >
              <Star
                className="h-5 w-5 text-[#6c5ce7] transition-transform duration-150 group-hover:scale-110"
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-[#a0a0a0]">N/D</span>
            </div>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(cafe);
            }}
            aria-label={
              isFavorite ? `Quitar ${cafe.name} de favoritos` : `Guardar ${cafe.name} en favoritos`
            }
            aria-pressed={isFavorite}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] text-[#a0a0a0] transition-colors duration-150 hover:bg-[#161616] hover:text-[#f5f5f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] cursor-pointer"
          >
            <Heart
              className={`h-5 w-5 transition-colors duration-150 ${
                isFavorite ? 'fill-[#6c5ce7] text-[#6c5ce7]' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Badges: Specialty Coffee & Precios altos */}
      {(cafe.isSpecialty || cafe.isHighPrice) && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {cafe.isSpecialty && (
            <span className="inline-block rounded-[4px] bg-[#6c5ce7] px-2.5 py-0.5 text-xs font-medium text-white whitespace-nowrap">
              Specialty Coffee
            </span>
          )}
          {cafe.isHighPrice && (
            <span className="inline-block rounded-[4px] bg-[#6c5ce7] px-2.5 py-0.5 text-xs font-medium text-white whitespace-nowrap">
              Precios altos
            </span>
          )}
        </div>
      )}

      {/* Top 3 reviews / tips */}
      <div className="mt-3.5 border-t border-[#2a2a2a] pt-3">
        {cafe.tips.length > 0 ? (
          <ul className="space-y-2.5" aria-label="Reseñas destacadas">
            {cafe.tips.slice(0, 3).map((tip) => (
              <li key={tip.id} className="text-xs leading-relaxed text-[#a0a0a0]">
                <p className="text-[#d4d4d4]">“{tip.text}”</p>
                <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-[#a0a0a0]">
                  <span className="truncate">
                    {tip.author}
                    {tip.isLocal && typeof tip.localRating === 'number'
                      ? ` · ${tip.localRating}/5 ★`
                      : ''}
                  </span>
                  <span className="shrink-0 tabular-nums">{tip.relativeDate}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-[#a0a0a0]">Sin reseñas disponibles</p>
        )}

        {/* Local review trigger & inline form */}
        <div className="mt-2.5" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setShowReviewForm((prev) => !prev)}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#a0a0a0] transition-colors hover:text-[#f5f5f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] rounded-[4px] px-1 cursor-pointer"
          >
            <MessageSquarePlus className="h-3.5 w-3.5 text-[#6c5ce7]" aria-hidden="true" />
            <span>{showReviewForm ? 'Cancelar reseña' : 'Añadir reseña local'}</span>
          </button>

          {showReviewForm && (
            <form
              onSubmit={handleSubmitReview}
              className="mt-2 space-y-2.5 rounded-[8px] border border-[#333333] bg-[#0a0a0a] p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#f5f5f5]">Tu puntuación</span>
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Puntuación">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setReviewRating(starVal)}
                      aria-label={`${starVal} estrellas`}
                      aria-pressed={reviewRating === starVal}
                      className="inline-flex min-h-[36px] min-w-[32px] items-center justify-center rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] cursor-pointer"
                    >
                      <Star
                        className={`h-4 w-4 transition-transform duration-150 hover:scale-110 ${
                          starVal <= reviewRating
                            ? 'fill-[#6c5ce7] text-[#6c5ce7]'
                            : 'text-[#555555]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                maxLength={40}
                placeholder="Tu nombre (opcional)"
                aria-label="Tu nombre"
                className="w-full rounded-[6px] border border-[#333333] bg-[#161616] px-3 py-2 text-xs text-[#f5f5f5] placeholder-[#737373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7]"
              />

              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                maxLength={120}
                rows={2}
                required
                placeholder="Comparte qué tal el café o el ambiente (máx. 120 caracteres)..."
                aria-label="Texto de la reseña"
                className="w-full resize-none rounded-[6px] border border-[#333333] bg-[#161616] px-3 py-2 text-xs text-[#f5f5f5] placeholder-[#737373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7]"
              />

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#a0a0a0] tabular-nums">
                  {reviewText.length}/120
                </span>
                <button
                  type="submit"
                  className="min-h-[36px] rounded-[6px] bg-[#6c5ce7] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#7b6df0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] cursor-pointer"
                >
                  Guardar reseña
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </article>
  );
};
