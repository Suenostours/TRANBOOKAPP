import { useLanguage } from "@/contexts/LanguageContext";
import Navbar from "@/components/Navbar";
import DriverSidebar from "@/components/DriverSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Receipt, Plus, Fuel, Wrench, Coffee, FileText, Upload, Image, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

const expenseIcons: Record<string, any> = { fuel: Fuel, maintenance: Wrench, food: Coffee, toll: FileText, other: Receipt };

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => { resolve((reader.result as string).split(",")[1]); };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function DriverExpenses() {
  const { t, lang } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { data: driver } = trpc.driver.myProfile.useQuery(undefined, { enabled: isAuthenticated });
  const { data: expenses, isLoading } = trpc.expense.byDriver.useQuery({ driverId: driver?.id || 0 }, { enabled: !!driver?.id });
  const utils = trpc.useUtils();

  const expenseLabels: Record<string, string> = lang === "en"
    ? { fuel: "Fuel", maintenance: "Maintenance", food: "Food", toll: "Toll", other: "Other" }
    : { fuel: "Carburant", maintenance: "Maintenance", food: "Nourriture", toll: "Péage", other: "Autre" };

  const [open, setOpen] = useState(false);
  const [type, setType] = useState("fuel");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const create = trpc.expense.create.useMutation({
    onSuccess: () => {
      toast.success(lang === "en" ? "Expense added" : "Dépense ajoutée");
      utils.expense.byDriver.invalidate();
      setOpen(false); setAmount(""); setDescription(""); setBookingId(""); setReceiptFile(null); setReceiptPreview(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error(lang === "en" ? "File must not exceed 5 MB" : "Le fichier ne doit pas dépasser 5 MB"); return; }
    setReceiptFile(file);
    setReceiptPreview(URL.createObjectURL(file));
  };

  const clearReceipt = () => { setReceiptFile(null); setReceiptPreview(null); if (fileInputRef.current) fileInputRef.current.value = ""; };

  const handleSubmit = async () => {
    let receiptBase64: string | undefined, receiptFileName: string | undefined, receiptContentType: string | undefined;
    if (receiptFile) { receiptBase64 = await fileToBase64(receiptFile); receiptFileName = receiptFile.name; receiptContentType = receiptFile.type; }
    create.mutate({ driverId: driver!.id, bookingId: parseInt(bookingId) || 0, type: type as any, amount: parseFloat(amount), description: description || undefined, receiptBase64, receiptFileName, receiptContentType });
  };

  const totalExpenses = expenses?.reduce((sum: number, e: any) => sum + parseFloat(e.amount || "0"), 0) || 0;

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex"><DriverSidebar />
        <main className="flex-1 p-6 lg:p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-heading text-2xl font-bold">{t.driver.expenses}</h1>
              <p className="text-muted-foreground text-sm mt-1">{expenses?.length || 0} {lang === "en" ? "recorded expenses" : "dépenses enregistrées"}</p>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild><Button className="bg-primary"><Plus className="h-4 w-4 mr-2" /> {lang === "en" ? "Add" : "Ajouter"}</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{lang === "en" ? "New Expense" : "Nouvelle dépense"}</DialogTitle></DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="space-y-2"><Label>{lang === "en" ? "Type" : "Type"}</Label>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fuel">{expenseLabels.fuel}</SelectItem>
                        <SelectItem value="maintenance">{expenseLabels.maintenance}</SelectItem>
                        <SelectItem value="food">{expenseLabels.food}</SelectItem>
                        <SelectItem value="toll">{expenseLabels.toll}</SelectItem>
                        <SelectItem value="other">{expenseLabels.other}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>{lang === "en" ? "Amount (MAD)" : "Montant (MAD)"}</Label><Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder={lang === "en" ? "e.g. 200" : "Ex: 200"} /></div>
                  <div className="space-y-2"><Label>{lang === "en" ? "Booking #" : "N° Réservation"}</Label><Input type="number" value={bookingId} onChange={e => setBookingId(e.target.value)} placeholder={lang === "en" ? "e.g. 101" : "Ex: 101"} /></div>
                  <div className="space-y-2"><Label>Description</Label><Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Description..." /></div>

                  <div className="space-y-2">
                    <Label>{lang === "en" ? "Receipt (photo)" : "Reçu (photo)"}</Label>
                    {receiptPreview ? (
                      <div className="relative">
                        <img src={receiptPreview} alt={lang === "en" ? "Receipt" : "Reçu"} className="w-full h-32 object-cover rounded-lg border" />
                        <Button variant="outline" size="sm" className="absolute top-2 right-2 h-7 w-7 p-0 bg-white/80" onClick={clearReceipt}><X className="h-4 w-4" /></Button>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors" onClick={() => fileInputRef.current?.click()}>
                        <Upload className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
                        <p className="text-sm text-muted-foreground">{lang === "en" ? "Click to add a receipt photo" : "Cliquez pour ajouter une photo du reçu"}</p>
                        <p className="text-xs text-muted-foreground/60 mt-1">{lang === "en" ? "JPG, PNG or PDF (max 5 MB)" : "JPG, PNG ou PDF (max 5 MB)"}</p>
                      </div>
                    )}
                    <input ref={fileInputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={handleFileChange} />
                  </div>

                  <Button className="w-full bg-primary" disabled={create.isPending || !amount || !bookingId} onClick={handleSubmit}>
                    {create.isPending ? t.common.loading : (lang === "en" ? "Add Expense" : "Ajouter la dépense")}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="mb-6 bg-gradient-to-br from-primary to-primary/80 text-white">
            <CardContent className="p-6">
              <p className="text-sm text-white/80">{lang === "en" ? "Total Expenses" : "Total des dépenses"}</p>
              <p className="font-heading text-3xl font-bold mt-1">{Math.round(totalExpenses)} {t.common.mad}</p>
            </CardContent>
          </Card>

          {isLoading && <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}</div>}

          <div className="space-y-2">
            {expenses?.map((e: any) => {
              const Icon = expenseIcons[e.type] || Receipt;
              return (
                <Card key={e.id} className="hover:shadow-sm transition-shadow">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center"><Icon className="h-5 w-5 text-muted-foreground" /></div>
                      <div>
                        <p className="font-medium text-sm">{expenseLabels[e.type] || e.type}</p>
                        <p className="text-xs text-muted-foreground">{e.description || "-"} {e.bookingId ? `· Trip #${e.bookingId}` : ""}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {e.receiptUrl && (<a href={e.receiptUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80"><Image className="h-5 w-5" /></a>)}
                      <div className="text-right">
                        <p className="font-semibold">{Math.round(parseFloat(e.amount || "0"))} {t.common.mad}</p>
                        <p className="text-xs text-muted-foreground">{new Date(e.createdAt).toLocaleDateString(lang === "en" ? "en-US" : "fr-FR")}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {!isLoading && (!expenses || expenses.length === 0) && (
            <Card><CardContent className="p-12 text-center"><Receipt className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">{lang === "en" ? "No expenses recorded" : "Aucune dépense enregistrée"}</p></CardContent></Card>
          )}
        </main>
      </div>
    </div>
  );
}
