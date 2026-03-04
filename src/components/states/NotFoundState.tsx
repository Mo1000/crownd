import { Link } from "@tanstack/react-router";
import { ArrowLeft, Crown, Search } from "lucide-react";
import { Button } from "#/ui/inputs/Button";

interface NotFoundStateProps {
  title?: string;
  message?: string;
  showBackButton?: boolean;
  showHomeButton?: boolean;
  fullScreen?: boolean;
}

export function NotFoundState({
  title = "Page introuvable",
  message = "La page que vous recherchez n'existe pas ou a été déplacée.",
  showBackButton = true,
  showHomeButton = true,
  fullScreen = true,
}: NotFoundStateProps) {
  const containerClasses = fullScreen
    ? "min-h-screen flex items-center justify-center "
    : "flex items-center justify-center py-16";

  return (
    <div className={containerClasses}>
      <div className='text-center max-w-md px-6'>
        {/* 404 Illustration */}
        <div className='mb-8'>
          <div className='relative'>
            <div className='text-8xl font-bold text-[#1E1E1E] select-none'>
              404
            </div>
            <Crown className='w-12 h-12 text-[#1A6BFF] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2' />
          </div>
        </div>

        {/* Error Title */}
        <h3 className="text-2xl font-light tracking-tight font-['Cormorant_Garamond'] text-[#FAFAFA] mb-3">
          {title}
        </h3>

        {/* Error Message */}
        <p className='text-[#A8A8A8] mb-8'>{message}</p>

        {/* Action Buttons */}
        <div className='flex items-center justify-center gap-3'>
          {showBackButton && (
            <Button
              type='button'
              onClick={() => window.history.back()}
              variant='outlined'
            >
              <ArrowLeft className='w-4 h-4' />
              Retour
            </Button>
          )}

          {showHomeButton && (
            <Link
              to='/'
              className='inline-flex items-center gap-2 px-6 py-3 bg-[#1A6BFF] text-white! font-medium rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5'
            >
              <Search className='w-4 h-4' />
              Voir les événements
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
