'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, QrCode, Download, User, Phone, Mail, Globe, FileText } from 'lucide-react'

interface ContactInfo {
  name: string
  phone: string
  email: string
  website: string
  bio: string
}

interface QRSize {
  label: string
  value: number
}

export default function Home() {
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    name: '',
    phone: '',
    email: '',
    website: '',
    bio: ''
  })
  const [qrCode, setQrCode] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [selectedSize, setSelectedSize] = useState<number>(256)
  const [downloadLoading, setDownloadLoading] = useState(false)

  const qrSizes: QRSize[] = [
    { label: '100×100', value: 100 },
    { label: '150×150', value: 150 },
    { label: '200×200', value: 200 },
    { label: '256×256', value: 256 },
    { label: '300×300', value: 300 },
    { label: '400×400', value: 400 },
    { label: '500×500', value: 500 },
    { label: '600×600', value: 600 },
    { label: '800×800', value: 800 },
    { label: '1000×1000', value: 1000 }
  ]

  // تحميل المعلومات عند بدء التطبيق
  useEffect(() => {
    generateQRCode(contactInfo)
  }, [])

  const generateQRCode = async (info: ContactInfo) => {
    if (!info.name && !info.phone && !info.email && !info.website && !info.bio) {
      setQrCode('')
      return
    }

    setLoading(true)
    try {
      // إنشاء نص vCard لمعرفة المعلومات
      const vCardText = `BEGIN:VCARD
VERSION:3.0
FN:${info.name}
TEL:${info.phone}
EMAIL:${info.email}
URL:${info.website}
NOTE:${info.bio}
END:VCARD`

      const response = await fetch('/api/generate-qr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: vCardText }),
      })

      if (response.ok) {
        const data = await response.json()
        setQrCode(data.qrCode)
      }
    } catch (error) {
      console.error('Error generating QR code:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof ContactInfo, value: string) => {
    const newInfo = { ...contactInfo, [field]: value }
    setContactInfo(newInfo)
    generateQRCode(newInfo)
  }

  const handleDownloadQR = async () => {
    if (!qrCode) return

    setDownloadLoading(true)
    try {
      // إنشاء كود QR بالحجم المحدد وبجودة عالية
      const vCardText = `BEGIN:VCARD
VERSION:3.0
FN:${contactInfo.name}
TEL:${contactInfo.phone}
EMAIL:${contactInfo.email}
URL:${contactInfo.website}
NOTE:${contactInfo.bio}
END:VCARD`

      const response = await fetch('/api/generate-qr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          text: vCardText,
          size: selectedSize,
          quality: 'high' // طلب جودة عالية
        }),
      })

      if (response.ok) {
        const data = await response.json()
        
        // تحويل الصورة إلى blob لجودة أفضل
        const imageResponse = await fetch(data.qrCode)
        const blob = await imageResponse.blob()
        
        // إنشاء اسم افتراضي ذكي
        const defaultName = contactInfo.name 
          ? `qrcode-${contactInfo.name.replace(/\s+/g, '-').toLowerCase()}-${selectedSize}x${selectedSize}.png`
          : `qrcode-business-card-${selectedSize}x${selectedSize}.png`
        
        // استخدام طريقة تسمح بتحديد مكان الحفظ مع الاسم في نفس الوقت
        if ('showSaveFilePicker' in window) {
          // للمتصفحات الحديثة التي تدعم File System Access API
          try {
            const fileHandle = await window.showSaveFilePicker({
              suggestedName: defaultName,
              types: [{
                description: 'PNG Image',
                accept: { 'image/png': ['.png'] },
              }],
            })
            const writable = await fileHandle.createWritable()
            await writable.write(blob)
            await writable.close()
          } catch (error) {
            // إذا ألغى المستخدم العملية أو حدث خطأ
            if (error.name !== 'AbortError') {
              console.error('Error saving file:', error)
              // الرجوع للطريقة التقليدية مع طلب الاسم
              const userFileName = window.prompt(
                '📝 أدخل اسم الملف:', 
                defaultName.replace('.png', '')
              )
              
              if (userFileName !== null) {
                const finalFileName = userFileName.trim() || defaultName.replace('.png', '')
                const fileNameWithExtension = finalFileName.endsWith('.png') 
                  ? finalFileName 
                  : `${finalFileName}.png`
                
                const url = URL.createObjectURL(blob)
                const link = document.createElement('a')
                link.href = url
                link.download = fileNameWithExtension
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
                URL.revokeObjectURL(url)
              }
            }
          }
        } else {
          // للمتصفحات القديمة - طلب الاسم أولاً ثم التحميل التقليدي
          const userFileName = window.prompt(
            '📝 أدخل اسم الملف:', 
            defaultName.replace('.png', '')
          )
          
          if (userFileName !== null) {
            const finalFileName = userFileName.trim() || defaultName.replace('.png', '')
            const fileNameWithExtension = finalFileName.endsWith('.png') 
              ? finalFileName 
              : `${finalFileName}.png`
            
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = fileNameWithExtension
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)
          }
        }
      }
    } catch (error) {
      console.error('Error downloading QR code:', error)
    } finally {
      setDownloadLoading(false)
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#2749F5' }} dir="rtl">
      <div className="max-w-7xl mx-auto p-3 sm:p-4 lg:p-6">
        <header className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 sm:p-8 mb-6 sm:mb-8 lg:mb-10">
          <div className="text-center">
            <div className="mb-4 sm:mb-6">
              {/* مكان للصورة المستقبلية */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center">
                <QrCode className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2 sm:mb-3">منشئ كود QR</h1>
            <p className="text-sm sm:text-base lg:text-lg text-blue-100 px-2 sm:px-0">أدخل معلومات الاتصال الخاصة بك لإنشاء كود QR دائم</p>
          </div>
        </header>

        <main className="grid lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {/* نموذج إدخال المعلومات */}
          <section aria-labelledby="contact-info-heading">
            <Card className="shadow-lg border-blue-200 bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle id="contact-info-heading" className="flex items-center gap-2 text-blue-900 text-lg sm:text-xl">
                  <User className="h-5 w-5 text-blue-600" aria-hidden="true" />
                  معلومات الاتصال
                </CardTitle>
                <CardDescription className="text-blue-600 text-sm sm:text-base">
                  أدخل معلوماتك الشخصية لإنشاء كود QR البزنس كارد
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-blue-900 font-medium text-sm sm:text-base">الاسم الكامل</Label>
                  <Input
                    id="name"
                    placeholder="أدخل اسمك الكامل"
                    value={contactInfo.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="text-right border-blue-200 focus:border-blue-400 focus:ring-blue-200 text-sm sm:text-base h-10 sm:h-11"
                    aria-describedby="name-help"
                  />
                  <p id="name-help" className="text-xs text-blue-600">سيظهر هذا الاسم في البزنس كارد</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2 text-blue-900 font-medium text-sm sm:text-base">
                    <Phone className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    رقم الهاتف
                  </Label>
                  <Input
                    id="phone"
                    placeholder="أدخل رقم هاتفك"
                    value={contactInfo.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="text-right border-blue-200 focus:border-blue-400 focus:ring-blue-200 text-sm sm:text-base h-10 sm:h-11"
                    type="tel"
                    aria-describedby="phone-help"
                  />
                  <p id="phone-help" className="text-xs text-blue-600">رقم الهاتف مع رمز الدولة (مثال: +9661234567890)</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2 text-blue-900 font-medium text-sm sm:text-base">
                    <Mail className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    البريد الإلكتروني
                  </Label>
                  <Input
                    id="email"
                    placeholder="أدخل بريدك الإلكتروني"
                    value={contactInfo.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="text-right border-blue-200 focus:border-blue-400 focus:ring-blue-200 text-sm sm:text-base h-10 sm:h-11"
                    type="email"
                    aria-describedby="email-help"
                  />
                  <p id="email-help" className="text-xs text-blue-600">البريد الإلكتروني الرسمي للعمل</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website" className="flex items-center gap-2 text-blue-900 font-medium text-sm sm:text-base">
                    <Globe className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    الموقع الإلكتروني
                  </Label>
                  <Input
                    id="website"
                    placeholder="أدخل رابط موقعك"
                    value={contactInfo.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                    className="text-right border-blue-200 focus:border-blue-400 focus:ring-blue-200 text-sm sm:text-base h-10 sm:h-11"
                    type="url"
                    aria-describedby="website-help"
                  />
                  <p id="website-help" className="text-xs text-blue-600">رابط موقعك الإلكتروني أو ملفات العمل</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio" className="flex items-center gap-2 text-blue-900 font-medium text-sm sm:text-base">
                    <FileText className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    نبذة عني
                  </Label>
                  <Textarea
                    id="bio"
                    placeholder="أدخل نبذة قصيرة عنك أو عملك"
                    value={contactInfo.bio}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    className="text-right min-h-[80px] sm:min-h-[100px] resize-none border-blue-200 focus:border-blue-400 focus:ring-blue-200 text-sm sm:text-base"
                    rows={3}
                    aria-describedby="bio-help"
                  />
                  <p id="bio-help" className="text-xs text-blue-600">نبذة قصيرة عن عملك أو خدماتك (اختياري)</p>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* عرض كود QR */}
          <section aria-labelledby="qr-code-heading">
            <Card className="shadow-lg border-blue-200 bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle id="qr-code-heading" className="flex items-center gap-2 text-blue-900 text-lg sm:text-xl">
                  <QrCode className="h-5 w-5 text-blue-600" aria-hidden="true" />
                  كود QR
                </CardTitle>
                <CardDescription className="text-blue-600 text-sm sm:text-base">
                  كود QR يحتوي على جميع معلومات البزنس كارد
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {loading ? (
                  <div className="flex items-center justify-center h-48 sm:h-56 lg:h-64" role="status" aria-label="جاري إنشاء كود QR">
                    <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-blue-400" />
                    <span className="sr-only">جاري إنشاء كود QR...</span>
                  </div>
                ) : qrCode ? (
                  <div className="space-y-4">
                    <div className="flex justify-center">
                      <div className="bg-white p-3 sm:p-4 rounded-lg shadow-inner border border-blue-100">
                        <img 
                          src={qrCode} 
                          alt="كود QR للبزنس كارد" 
                          className="w-48 h-48 sm:w-56 sm:h-56 lg:w-64 lg:h-64 object-contain"
                        />
                      </div>
                    </div>
                    
                    {/* قسم تحميل كود QR */}
                    <div className="space-y-3">
                      <div className="flex flex-col sm:flex-row gap-2 items-center">
                        <Label htmlFor="qr-size" className="text-blue-900 font-medium text-sm sm:text-base whitespace-nowrap">
                          حجم التحميل:
                        </Label>
                        <select
                          id="qr-size"
                          value={selectedSize}
                          onChange={(e) => setSelectedSize(Number(e.target.value))}
                          className="flex-1 px-3 py-2 border border-blue-200 rounded-lg focus:border-blue-400 focus:ring-blue-200 text-sm sm:text-base bg-white text-right"
                          aria-describedby="size-help"
                        >
                          {qrSizes.map((size) => (
                            <option key={size.value} value={size.value}>
                              {size.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <p id="size-help" className="text-xs text-blue-600">اختر الحجم المناسب لاستخدامك (300x300 للطباعة، 256x256 للويب)</p>
                      
                      <Button 
                        onClick={handleDownloadQR}
                        disabled={downloadLoading || !qrCode}
                        className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-medium text-sm sm:text-base h-10 sm:h-11 transition-all duration-300 shadow-lg hover:shadow-xl"
                        aria-describedby="download-help"
                      >
                        {downloadLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                            جاري التحميل...
                          </>
                        ) : (
                          <>
                            <Download className="h-4 w-4 ml-2" />
                            تحميل كود QR ({selectedSize}×{selectedSize})
                          </>
                        )}
                      </Button>
                      <p id="download-help" className="text-xs text-blue-600">سيتم تحميل كود QR بجودة عالية بصيغة PNG</p>
                    </div>
                    
                    <div className="text-center text-xs sm:text-sm text-blue-600 px-2">
                      <p className="mb-1">يمكنك مسح هذا الكود باستخدام أي هاتف ذكي</p>
                      <p>لحفظ معلومات الاتصال مباشرة</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-48 sm:h-56 lg:h-64 text-blue-300">
                    <div className="text-center px-4">
                      <QrCode className="h-12 w-12 sm:h-14 sm:w-14 lg:h-16 lg:w-16 mx-auto mb-3 sm:mb-4 opacity-50" aria-hidden="true" />
                      <p className="text-xs sm:text-sm">أدخل معلوماتك لإنشاء كود QR</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        </main>

        {/* توقيع المصمم */}
        <footer className="mt-12 sm:mt-16 lg:mt-20">
          <div className="w-full">
            <div className="bg-gradient-to-r from-blue-100/50 to-cyan-100/50 backdrop-blur-sm border border-blue-200/50 shadow-lg">
              <div className="flex items-center justify-center p-6 sm:p-8">
                <div className="text-center space-y-3">
                  <p className="text-blue-700 font-medium text-base sm:text-lg">Ahmed Abou EL Hassan</p>
                  <div className="flex items-center justify-center space-x-3 space-x-reverse">
                    <span className="text-blue-600 text-sm sm:text-base">@A_Abouelhassan</span>
                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}