import React, { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import JsBarcode from 'jsbarcode';
import { toPng } from 'html-to-image';
import { Download, Share2, Link, QrCode, BarChart3, Check, Copy, AlertCircle } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
const translations = {
  en: {
    title: 'QR & Barcode Generator',
    subtitle: 'Transform any URL into beautiful, shareable QR codes and barcodes',
    urlPlaceholder: 'Enter your URL (e.g., example.com)',
    copyUrl: 'Copy URL',
    validUrlMessage: 'Please enter a valid URL (it will be auto-formatted)',
    qrCodeTitle: 'QR Code',
    qrCodeSubtitle: 'Scan with any device',
    barcodeTitle: 'Barcode',
    barcodeSubtitle: 'CODE128 format',
    download: 'Download',
    downloading: 'Downloading...',
    share: 'Share',
    readyToGenerateTitle: 'Ready to Generate',
    readyToGenerateSubtitle: 'Enter a URL above to create your QR code and barcode',
    footer: 'Copy@Right for PavoReal',
    eshopTitle: 'Visit Our E-Shop!',
    eshopDescription: 'Discover amazing deals and products. Scan your QR codes or share your links directly with friends and shop easily from our online store.',
    eshopButton: 'Go to E-Shop',
  },
  ar: {
    title: 'مولد رمز الاستجابة السريعة والباركود',
    subtitle: 'حوّل أي رابط إلى رموز QR وباركود جميلة وقابلة للمشاركة',
    urlPlaceholder: 'أدخل رابطك (مثال: example.com)',
    copyUrl: 'نسخ الرابط',
    validUrlMessage: 'يرجى إدخال رابط صالح (سيتم تنسيقه تلقائيًا)',
    qrCodeTitle: 'رمز الاستجابة السريعة',
    qrCodeSubtitle: 'امسح باستخدام أي جهاز',
    barcodeTitle: 'الباركود',
    barcodeSubtitle: 'صيغة CODE128',
    download: 'تنزيل',
    downloading: 'جارٍ التنزيل...',
    share: 'مشاركة',
    readyToGenerateTitle: 'جاهز للتوليد',
    readyToGenerateSubtitle: 'أدخل رابطًا أعلاه لإنشاء رمز QR والباركود الخاص بك',
    footer: 'Pavoreal جميع الحقوق محفوظة لدى',
    eshopTitle: 'تصفح متجرنا الإلكتروني!',
    eshopDescription: 'اكتشف عروضًا ومنتجات رائعة. امسح رموز QR الخاصة بك أو شارك روابطك مباشرة مع الأصدقاء وتسوق بسهولة من متجرنا عبر الإنترنت.',
    eshopButton: 'اذهب إلى المتجر',
  },
};

function App() {
  const [url, setUrl] = useState('');
  const [isValidUrl, setIsValidUrl] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadingQR, setDownloadingQR] = useState(false);
  const [downloadingBarcode, setDownloadingBarcode] = useState(false);
  const [language, setLanguage] = useState<'en' | 'ar'>('ar');
  const qrRef = useRef<HTMLDivElement>(null);
  const barcodeRef = useRef<HTMLDivElement>(null);
  const barcodeCanvasRef = useRef<HTMLCanvasElement>(null);

  const t = translations[language];

  useEffect(() => {
    const isValid = /^https?:\/\/.+\..+/.test(url);
    setIsValidUrl(isValid);
  }, [url]);

  useEffect(() => {
    if (url && isValidUrl && barcodeCanvasRef.current) {
      try {
        JsBarcode(barcodeCanvasRef.current, url, {
          format: 'CODE128',
          width: 2,
          height: 60,
          displayValue: false,
          background: 'transparent',
          lineColor: 'black',
        });
      } catch (error) {
        console.error('Barcode generation error:', error);
      }
    }
  }, [url, isValidUrl]);

  const validateAndFormatUrl = (input: string) => {
    let formatted = input.trim();
    if (formatted && !formatted.startsWith('http://') && !formatted.startsWith('https://')) {
      formatted = 'https://' + formatted;
    }
    return formatted;
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value);
  };

  const handleUrlBlur = () => {
    if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
      setUrl(validateAndFormatUrl(url));
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const downloadImage = async (ref: React.RefObject<HTMLDivElement>, filename: string, setLoading: (loading: boolean) => void) => {
    if (!ref.current) return;

    setLoading(true);
    try {
      const dataUrl = await toPng(ref.current, {
        backgroundColor: 'white',
        pixelRatio: 3,
        width: ref.current.offsetWidth * 2,
        height: ref.current.offsetHeight * 2,
      });

      const link = document.createElement('a');
      link.download = filename;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Failed to download image:', error);
    } finally {
      setLoading(false);
    }
  };

  const shareImage = async (ref: React.RefObject<HTMLDivElement>, title: string) => {
    if (!ref.current) return;

    try {
      const dataUrl = await toPng(ref.current, {
        backgroundColor: 'white',
        pixelRatio: 2,
      });

      const blob = await fetch(dataUrl).then(res => res.blob());
      const file = new File([blob], `${title.toLowerCase().replace(' ', '_')}.png`, { type: 'image/png' });

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: title,
          text: `Generated ${title} for: ${url}`,
          files: [file],
        });
      } else {
        await navigator.clipboard.write([
          new ClipboardItem({
            'image/png': blob,
          }),
        ]);
        alert(language === 'ar' ? 'تم نسخ الصورة إلى الحافظة! يمكنك الآن لصقها في التطبيقات الأخرى.' : 'Image copied to clipboard! You can now paste it in other apps.');
      }
    } catch (error) {
      console.error('Failed to share:', error);
      try {
        await navigator.clipboard.writeText(url);
        alert(language === 'ar' ? 'تم نسخ الرابط إلى الحافظة للمشاركة!' : 'URL copied to clipboard for sharing!');
      } catch (clipError) {
        console.error('Failed to copy URL:', clipError);
      }
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4 ${language === 'ar' ? 'direction-rtl text-right' : ''}`}>
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-700"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Language Toggle */}
        <div className="text-right mb-4">
          <button
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
            className="bg-white/10 hover:bg-white/20 text-white font-medium py-2 px-4 rounded-xl transition-all duration-200"
          >
            {language === 'en' ? 'العربية' : 'English'}
          </button>
        </div>

       {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl mb-4 border border-white/20">
            <QrCode className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
            {t.title}
          </h1>
          <p className="text-purple-200 text-lg">{t.subtitle}</p>
        </div>

{/* E-Shop Advertisement Section */}
<div className="relative overflow-hidden rounded-3xl mb-8">
  {/* Gradient background */}
  <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 rounded-3xl filter blur-lg opacity-80 pointer-events-none"></div>

  {/* Subtle pulse overlay */}
  <div className="absolute inset-0 bg-white/10 mix-blend-soft-light animate-pulse rounded-3xl pointer-events-none"></div>

  {/* Floating decorative circles */}
  <div className="absolute top-[-20px] left-[-20px] w-32 h-32 bg-white/10 rounded-full animate-bounce-slow pointer-events-none"></div>
  <div className="absolute bottom-[-20px] right-[-20px] w-40 h-40 bg-white/10 rounded-full animate-bounce-slow delay-500 pointer-events-none"></div>

  {/* Ad Label / Ribbon */}
  <div className="absolute top-4 left-4 bg-white/90 text-orange-500 font-bold text-sm px-3 py-1 rounded-full flex items-center space-x-1 rtl:space-x-reverse z-20 shadow-md">
    <span>🔥</span>
    <span>{language === 'ar' ? 'إعلان' : 'Ad'}</span>
  </div>

  {/* Main content card */}
  <div className="relative p-8 md:p-12 text-center z-10">
    {/* Title */}
    <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 drop-shadow-lg">
      {language === 'ar' ? 'Pavoreal تسوق الآن من متجرنا الإلكتروني!' : 'Shop Now from Our E-Shop! Pavoreal'}
    </h2>

    {/* Description */}
    <p className="text-white/90 mb-6 text-lg md:text-xl drop-shadow-sm">
      {language === 'ar'
        ? 'Pavoreal اكتشف منتجاتنا الحصرية واحصل على عروض رائعة في.'
        : 'Discover our exclusive products and get amazing deals in Pavoreal.'}
    </p>

    {/* CTA Button */}
    <a
      href="https://shoppavoreal.com"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block bg-white text-orange-500 font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-200 hover:bg-white/90 mb-6"
    >
      {language === 'ar' ? 'زيارة المتجر' : 'Visit Store'}
    </a>

    {/* Product boxes */}
    <div className="flex overflow-x-auto md:overflow-x-visible justify-center gap-4 mb-4">
      {['/product1.jpg', '/product2.JPG', '/product3.JPG', '/product4.JPG'].map((src, idx) => (
        <div
          key={idx}
          className="flex-shrink-0 w-28 h-28 md:w-32 md:h-32 bg-white/20 rounded-xl shadow-md hover:shadow-xl hover:scale-105 transition-transform duration-300 overflow-hidden"
        >
          <img src={src} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
        </div>
      ))}
    </div>

    {/* Optional Logo */}
    <img
      src="/PreLogo.png"
      alt="E-Shop Logo"
      className="absolute bottom-4 right-4 w-40 h-20 md:w-48 md:h-28 opacity-90 animate-float pointer-events-none"
    />
  </div>
</div>

{/* Add animations in your CSS (Tailwind + custom) */}
<style>
{`
  @keyframes bounce-slow {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-6px); }
  }
  .animate-bounce-slow {
    animation: bounce-slow 6s ease-in-out infinite;
  }
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-4px); }
  }
  .animate-float {
    animation: float 4s ease-in-out infinite;
  }
`}
</style>





        {/* URL Input */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 md:p-8 mb-8 border border-white/20 shadow-2xl">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Link className="h-5 w-5 text-gray-300" />
            </div>
            <input
              type="text"
              value={url}
              onChange={handleUrlChange}
              onBlur={handleUrlBlur}
              placeholder={t.urlPlaceholder}
              className="w-full pl-12 pr-20 py-4 bg-white/5 border border-white/20 rounded-2xl text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent backdrop-blur-sm transition-all duration-200"
            />
            {url && (
              <div className="absolute inset-y-0 right-0 flex items-center space-x-2 pr-4">
                {isValidUrl ? <Check className="h-5 w-5 text-green-400" /> : url.length > 0 ? <AlertCircle className="h-5 w-5 text-yellow-400" /> : null}
                <button onClick={copyToClipboard} className="p-1 hover:bg-white/10 rounded-lg transition-colors duration-200" title={t.copyUrl}>
                  {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4 text-gray-300 hover:text-white" />}
                </button>
              </div>
            )}
          </div>
          {url && !isValidUrl && (
            <p className="mt-2 text-sm text-yellow-300 flex items-center">
              <AlertCircle className="h-4 w-4 mr-1" />
              {t.validUrlMessage}
            </p>
          )}
        </div>

        {/* QR Code and Barcode Display */}
        {url && isValidUrl && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {/* QR Code Card */}
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 md:p-8 border border-white/20 shadow-2xl transform hover:scale-[1.02] transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                    <QrCode className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white">{t.qrCodeTitle}</h3>
                    <p className="text-purple-200 text-sm">{t.qrCodeSubtitle}</p>
                  </div>
                </div>
              </div>

              <div ref={qrRef} className="bg-white rounded-2xl p-6 mb-6 flex items-center justify-center">
                <QRCodeSVG value={validateAndFormatUrl(url)} size={200} bgColor="white" fgColor="black" level="H" includeMargin={true} />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => downloadImage(qrRef, 'qr-code.png', setDownloadingQR)}
                  disabled={downloadingQR}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                >
                  <Download className="w-4 h-4" />
                  <span>{downloadingQR ? t.downloading : t.download}</span>
                </button>
                <button
                  onClick={() => shareImage(qrRef, t.qrCodeTitle)}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 border border-white/20 shadow-lg hover:shadow-xl"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{t.share}</span>
                </button>
              </div>
            </div>

            {/* Barcode Card */}
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 md:p-8 border border-white/20 shadow-2xl transform hover:scale-[1.02] transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white">{t.barcodeTitle}</h3>
                    <p className="text-purple-200 text-sm">{t.barcodeSubtitle}</p>
                  </div>
                </div>
              </div>

              <div ref={barcodeRef} className="bg-white rounded-2xl p-6 mb-6 flex items-center justify-center min-h-[120px]">
                <canvas ref={barcodeCanvasRef} className="max-w-full h-auto" />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => downloadImage(barcodeRef, 'barcode.png', setDownloadingBarcode)}
                  disabled={downloadingBarcode}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                >
                  <Download className="w-4 h-4" />
                  <span>{downloadingBarcode ? t.downloading : t.download}</span>
                </button>
                <button
                  onClick={() => shareImage(barcodeRef, t.barcodeTitle)}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 border border-white/20 shadow-lg hover:shadow-xl"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{t.share}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!url && (
          <div className="bg-white/5 backdrop-blur-md rounded-3xl p-12 text-center border border-white/10">
            <div className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Link className="w-10 h-10 text-white/60" />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-2">{t.readyToGenerateTitle}</h3>
            <p className="text-purple-200 text-lg">{t.readyToGenerateSubtitle}</p>
          </div>
        )}

      

        {/* Footer */}
        <div className="text-center mt-12 text-purple-200">
          <p className="text-sm">{t.footer}</p>
        </div>
      </div>
      <Analytics />
    </div>
  );
}

export default App;
