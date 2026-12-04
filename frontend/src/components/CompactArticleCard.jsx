import React from 'react';
import { Clock, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import ArticleCardImage from './ArticleCardImage';
import { getCategoryDisplayLabel } from '../config/publicHubs';
import { getPrimaryLocationLabel } from '../utils/articlePrimaryLocation';

const CompactArticleCard = ({
  article,
  onClick,
  horizontal = false,
  priority = false,
  variant = "default",
  mobileCompact = false,
  desktopCompact = false,
  desktopPaired = false,
}) => {
  const [imageError, setImageError] = React.useState(false);
  const [imageLoaded, setImageLoaded] = React.useState(false);
  React.useLayoutEffect(() => {
    setImageError(false);
    setImageLoaded(false);
  }, [article.image]);
  
  // Calculate reading time (average 200 words per minute)
  const calculateReadTime = (content) => {
    if (!content) return 1;
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    return minutes < 1 ? 1 : minutes;
  };

  const readTime = calculateReadTime(article.content);
const formatDate = (dateString) => {
    if (!dateString) return '';
    const normalized =
      typeof dateString === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(dateString)
        ? `${dateString}Z`
        : dateString;
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return '';
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + " " + date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const fallbackImage = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&q=60&fit=crop';

  // Optimized image URL with size parameters
  const getOptimizedImageUrl = (url, width = 400) => {
    if (!url) return '';
    // For Unsplash images, add optimization parameters
    if (url.includes('unsplash.com')) {
      const baseUrl = url.split('?')[0];
      return `${baseUrl}?w=${width}&q=60&fit=crop&auto=format`;
    }
    return url;
  };

  if (variant === "editorial") {
    const Wrapper = mobileCompact ? Link : 'article';
    const category =
      getCategoryDisplayLabel(String(article?.displayCategory || article?.category || "").trim());
    const location = getPrimaryLocationLabel(article);

    return (
      <Wrapper
        {...(mobileCompact ? { to: article.url, 'aria-label': article.title } : { onClick: () => onClick(article) })}
        className={`group cursor-pointer overflow-hidden rounded-xl border border-slate-200/70 bg-white transition-colors hover:border-slate-300 dark:border-gray-700 dark:bg-gray-800/70 dark:hover:border-gray-600 ${mobileCompact ? 'flex gap-3 p-3 sm:block sm:p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:focus-visible:outline-blue-300' : ''} ${desktopCompact ? 'lg:flex lg:items-start lg:gap-2 lg:px-2.5 lg:py-3' : ''}`}
        data-testid={`article-card-${article.id}`}
      >
        {article.image ? (
            <ArticleCardImage
              frameClassName={`relative overflow-hidden bg-slate-100 dark:bg-gray-700 ${mobileCompact ? 'w-[88px] h-[90px] shrink-0 rounded sm:rounded-none sm:w-auto sm:h-auto sm:aspect-[16/10]' : 'aspect-[16/10]'} ${desktopCompact ? 'lg:h-auto lg:shrink-0 lg:rounded lg:aspect-auto' : ''}`}
              portraitFrameClassName={desktopCompact ? `lg:w-28 ${desktopPaired ? 'xl:w-[84px]' : ''}` : ''}
              nonPortraitFrameClassName={desktopCompact ? 'lg:w-40 lg:max-w-[42%]' : ''}
              landscapeFrameClassName={`${mobileCompact ? 'max-sm:!h-auto max-sm:aspect-[44/45] max-sm:self-stretch' : ''} ${desktopCompact ? 'lg:self-stretch' : ''}`}
              landscapeImageClassName={`${mobileCompact ? 'max-sm:absolute max-sm:inset-0 max-sm:!h-full' : ''} ${desktopCompact ? 'lg:absolute lg:inset-0 lg:!h-full' : ''}`}
              landscapeMinimumClassName={mobileCompact || desktopCompact ? `hidden ${mobileCompact ? 'max-sm:block' : ''} ${desktopCompact ? 'lg:block' : ''}` : ''}
              src={imageError ? fallbackImage : getOptimizedImageUrl(article.image, 640)}
              imageDimensions={article.image_dimensions}
              alt={article.title}
              onError={handleImageError}
              onLoad={() => setImageLoaded(true)}
              loading={priority ? "eager" : "lazy"}
              fetchpriority={priority ? "high" : "auto"}
              width="640"
              height="400"
              decoding="async"
              coverClassName={`group-hover:scale-[1.025] ${desktopCompact ? 'lg:group-hover:scale-100' : ''}`}
              className={`h-full w-full transition duration-500 ease-out ${desktopCompact ? 'lg:h-auto' : ''} ${
                imageLoaded ? "opacity-100" : "opacity-0"
              }`}
            >
              {!imageLoaded && <div className="absolute inset-0 animate-pulse bg-slate-200 dark:bg-gray-700" />}
            </ArticleCardImage>
        ) : null}

        <div className={`${mobileCompact ? 'min-w-0 flex-1 flex flex-col self-stretch text-[16px] [overflow-wrap:anywhere] sm:block sm:self-auto sm:p-4 sm:text-base sm:[overflow-wrap:normal]' : 'p-4'} ${desktopCompact ? 'lg:min-w-0 lg:flex-1 lg:self-stretch lg:flex lg:flex-col lg:mt-0 lg:p-0 lg:[overflow-wrap:anywhere]' : ''}`}>
          {(category || location) ? (
            <div className={`${mobileCompact ? 'mb-1 leading-tight sm:mb-2 sm:[line-height:inherit]' : 'mb-2'} flex flex-wrap items-center gap-x-2 text-[10px] font-semibold uppercase tracking-[0.12em] ${mobileCompact ? '[overflow-wrap:normal] [word-break:normal]' : ''} ${desktopCompact ? 'lg:mb-1 lg:leading-tight' : ''}`}>
              {category ? (
                <span className="text-emerald-700 dark:text-emerald-400">
                  {category}
                </span>
              ) : null}
              {category && location ? (
                <span className="text-slate-300 dark:text-gray-600" aria-hidden="true">
                  •
                </span>
              ) : null}
              {location ? (
                <span className="text-slate-500 dark:text-gray-400">
                  {location}
                </span>
              ) : null}
            </div>
          ) : null}

          <h3 className={`font-headline font-semibold tracking-[-0.02em] text-slate-950 transition-colors group-hover:text-[#1E3A8A] dark:text-white dark:group-hover:text-blue-300 ${mobileCompact ? 'text-[16px] leading-[1.25] line-clamp-3 sm:text-xl sm:leading-[1.18] sm:line-clamp-3' : 'text-xl leading-[1.18] line-clamp-3'}`}>
            {article.title}
          </h3>

          <div className={`${mobileCompact ? 'mt-auto pt-2 sm:pt-0 sm:mt-4' : 'mt-4'} flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-gray-400 ${desktopCompact ? 'lg:mt-auto lg:pt-2 lg:gap-x-2' : ''}`}>
            <span className={mobileCompact ? 'flex min-w-0 max-w-full items-center gap-1 sm:min-w-[auto] sm:max-w-none' : 'flex items-center gap-1'}>
              <Clock className={`h-3.5 w-3.5 ${mobileCompact ? 'shrink-0 sm:shrink' : ''}`} aria-hidden="true" />
              {formatDate(article.publishedDate)}
            </span>
            <span className={mobileCompact ? 'flex min-w-0 max-w-full items-center gap-1 sm:min-w-[auto] sm:max-w-none' : 'flex items-center gap-1'}>
              <BookOpen className={`h-3.5 w-3.5 ${mobileCompact ? 'shrink-0 sm:shrink' : ''}`} aria-hidden="true" />
              {readTime} min read
            </span>
          </div>
        </div>
      </Wrapper>
    );
  }

  if (horizontal) {
    return (
      <div 
        className="flex gap-4 cursor-pointer group hover:bg-gray-50 dark:hover:bg-gray-700 p-4 rounded-lg transition-colors touch-target min-h-[88px]"
        onClick={() => onClick(article)}
        data-testid={`article-card-${article.id}`}
      >
        {article.image ? (
            <ArticleCardImage
              frameClassName="relative w-28 h-20 md:w-32 md:h-24 flex-shrink-0 overflow-hidden rounded bg-gray-200 dark:bg-gray-700"
              src={imageError ? fallbackImage : getOptimizedImageUrl(article.image, 256)} 
              imageDimensions={article.image_dimensions}
              alt={article.title}
              onError={handleImageError}
              onLoad={() => setImageLoaded(true)}
              loading={priority ? "eager" : "lazy"}
              fetchpriority={priority ? "high" : "auto"}
              width="128"
              height="96"
              decoding="async"
              coverClassName="group-hover:scale-105"
              className={`w-full h-full transition-transform duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            >
              {!imageLoaded && <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 animate-pulse" />}
            </ArticleCardImage>
        ) : null}
        <div className="flex-1 min-w-0">
          <h3 className="font-headline text-base md:text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 group-hover:text-[#1E3A8A] dark:group-hover:text-blue-400 group-hover:underline underline-offset-2 transition-colors mb-1">
            {article.title}
          </h3>
          <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDate(article.publishedDate)}
            </span>
            <span className="flex items-center gap-1">
              <BookOpen className="h-3 w-3" />
              {readTime} min read
            </span>
            </div>
        </div>
      </div>
    );
  }

  if (!article.image) {
    return (
      <div 
        className="cursor-pointer group relative bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-lg transition-all duration-300 touch-target"
        onClick={() => onClick(article)}
        data-testid={`article-card-${article.id}`}
      >
        <div className="p-4 md:p-5">
          <h3 className="font-headline text-lg md:text-xl font-semibold text-gray-900 dark:text-white line-clamp-3 group-hover:text-[#1E3A8A] dark:group-hover:text-blue-400 group-hover:underline underline-offset-2 transition-colors mb-2">
            {article.title}
          </h3>
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 line-clamp-3 mb-3">
            {article.summary ?? ''}
          </p>
          <div className="flex items-center justify-between text-xs md:text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formatDate(article.publishedDate)}
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="h-4 w-4" />
                {readTime} min
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="cursor-pointer group relative bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-lg transition-all duration-300 touch-target"
      onClick={() => onClick(article)}
      data-testid={`article-card-${article.id}`}
    >
        <ArticleCardImage
          frameClassName="relative h-44 md:h-48 overflow-hidden rounded-t-lg bg-gray-200 dark:bg-gray-700"
          src={imageError ? fallbackImage : getOptimizedImageUrl(article.image, 400)} 
          imageDimensions={article.image_dimensions}
          alt={article.title}
          onError={handleImageError}
          onLoad={() => setImageLoaded(true)}
          loading={priority ? "eager" : "lazy"}
          fetchpriority={priority ? "high" : "auto"}
          width="400"
          height="192"
          decoding="async"
          coverClassName="group-hover:scale-105"
          className={`w-full h-full transition-transform duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
        >
          {!imageLoaded && <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 animate-pulse" />}
        </ArticleCardImage>
      
      <div className="p-4">
        <h3 className="font-headline text-lg md:text-xl font-semibold text-gray-900 dark:text-white line-clamp-2 group-hover:text-[#1E3A8A] dark:group-hover:text-blue-400 group-hover:underline underline-offset-2 transition-colors mb-2">
          {article.title}
        </h3>
        <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
          {article.summary ?? ''}
        </p>
        
        <div className="flex items-center justify-between text-xs md:text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {formatDate(article.publishedDate)}
            </span>
            <span className="flex items-center gap-1">
              <BookOpen className="h-4 w-4" />
              {readTime} min
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(CompactArticleCard);
