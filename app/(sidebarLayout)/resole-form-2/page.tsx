"use client";

import {
  addressAtom,
  lastCreatedOrderAtom,
  shoeDetailsAtom,
  uploadingImageFilesAtom,
} from "@/app/common/atoms/atoms";
import Spinner from "@/app/common/components/spinner";
import { provinces, resoleServices } from "@/app/common/data/data";
import { getUserAddresses } from "@/app/common/services/address.service";
import {
  getCurrentUser,
  onAuthStateChange,
} from "@/app/common/services/pocketbase.service";
import { postResoleOrder } from "@/app/common/services/resole-order.service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAtom } from "jotai";
import { ArrowLeft, ArrowRight, Check, MapPin, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const FormSchema = z.object({
  fName: z.string().min(1, "First name is required."),
  lName: z.string().min(1, "Last name is required."),
  email: z.string().email("Please enter a valid email address."),
  phone: z.string().min(10, "Please enter a valid phone number."),
  address: z.string().min(1, "Street address is required."),
  city: z.string().min(2, "City is required."),
  apartment: z.string().optional(),
  province: z.string().min(1, "Please select a province."),
  postal: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[ABCEGHJ-NPRSTVXY][0-9][ABCEGHJ-NPRSTV-Z][ -]?[0-9][ABCEGHJ-NPRSTV-Z][0-9]$/i,
      "Please enter a valid Canadian postal code."
    ),
});

export default function SubmitAddressForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [deliveryType, setDeliveryType] = useState<"Shipping" | "Pickup">(
    "Shipping"
  );
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [address, setAddress] = useAtom(addressAtom);
  const [shoeDetails, setShoeDetails] = useAtom(shoeDetailsAtom);
  const [imageFiles, setImageFiles] = useAtom(uploadingImageFilesAtom);
  const [, setLastCreatedOrder] = useAtom(lastCreatedOrderAtom);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      fName: address.fName || "",
      lName: address.lName || "",
      email: address.email || "",
      phone: address.phone || "",
      address: address.address || "",
      city: address.city || "",
      apartment: address.apartment || "",
      province: address.province || "",
      postal: address.postal || "",
    },
  });

  useEffect(() => {
    const loadUserAndAddresses = async (u: any) => {
      if (u?.email && !form.getValues("email")) {
        form.setValue("email", u.email, { shouldDirty: true });
      }
      if (u?.id) {
        const res = await getUserAddresses();
        if (Array.isArray(res)) {
          setSavedAddresses(res);
        }
      }
    };

    const currentUser = getCurrentUser();
    loadUserAndAddresses(currentUser);

    const unsubscribe = onAuthStateChange((_token, record) => {
      loadUserAndAddresses(record);
    });
    return () => unsubscribe();
  }, [form]);

  const applySavedAddress = (saved: any) => {
    form.setValue("fName", saved.first_name || "");
    form.setValue("lName", saved.last_name || "");
    form.setValue("phone", saved.phone || "");
    form.setValue("address", saved.street_line1 || "");
    form.setValue("apartment", saved.street_line2 || "");
    form.setValue("city", saved.city || "");
    form.setValue("province", saved.province || "");
    form.setValue("postal", saved.postal_code || "");
  };

  const validShoes = (shoeDetails?.shoes || []).filter(
    (s) => s.manufacturer && s.model && s.serviceType
  );

  const estimatedTotal = validShoes.reduce((sum, s) => {
    const found = resoleServices.find((srv) => srv.name === s.serviceType);
    return sum + (found?.price ?? 45);
  }, 0);

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    if (validShoes.length === 0) {
      toast({
        title: "Missing shoe details",
        description: "Please add at least one pair of shoes first.",
        variant: "destructive",
      });
      router.push("/resole-form");
      return;
    }

    setIsLoading(true);
    const normalized = { ...data, apartment: data.apartment || "" };
    setAddress(normalized);

    const formData = new FormData();
    formData.append("address", JSON.stringify(normalized));
    formData.append("shoes", JSON.stringify(validShoes));
    formData.append("deliveryType", deliveryType);
    validShoes.forEach((_, idx) => {
      if (imageFiles[idx]) {
        formData.append(`shoe_image_${idx}`, imageFiles[idx] as File);
      }
    });

    const result = await postResoleOrder(formData);
    setIsLoading(false);

    if (result.status === "success") {
      setLastCreatedOrder(result.data);
      setImageFiles([]);
      setShoeDetails({
        shoes: [
          {
            size: "",
            manufacturer: "",
            otherManufacturer: "",
            model: "",
            serviceType: "",
            image: "",
          },
        ],
      });
      router.push("/resole-form-3");
    } else {
      toast({
        title: "Could not submit order",
        description: result.message || "Please try again.",
        variant: "destructive",
      });
    }
  }

  if (validShoes.length === 0) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle>No Shoes Added Yet</CardTitle>
            <CardDescription>
              Start with Step 1 to tell us about the climbing shoes you&apos;re
              sending in.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/resole-form">Go to Step 1</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl 3xl:max-w-[1400px] space-y-8">
        {/* Step Indicator */}
        <div className="flex items-center justify-between text-sm">
          <Link
            href="/resole-form"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-xs text-primary">
              <Check className="h-3.5 w-3.5" />
            </span>
            <span>Shoe Details</span>
          </Link>
          <div className="h-px flex-1 mx-3 bg-primary/40" />
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
              2
            </span>
            <span>Shipping &amp; Review</span>
          </div>
          <div className="h-px flex-1 mx-3 bg-border" />
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border text-xs">
              <Check className="h-3.5 w-3.5" />
            </span>
            <span className="hidden sm:inline">Confirmed</span>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Card>
              <CardHeader>
                <CardTitle>Contact &amp; Return Address</CardTitle>
                <CardDescription>
                  Where should we send updates and your resoled shoes?
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {savedAddresses.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Quick-fill from saved addresses:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {savedAddresses.map((addr) => (
                        <Button
                          key={addr.id}
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => applySavedAddress(addr)}
                          className="gap-1.5 text-xs">
                          <MapPin className="h-3.5 w-3.5" />
                          {addr.street_line1}, {addr.city}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant={
                      deliveryType === "Shipping" ? "default" : "outline"
                    }
                    onClick={() => setDeliveryType("Shipping")}
                    className="gap-2">
                    <Truck className="h-4 w-4" />
                    Ship to Me
                  </Button>
                  <Button
                    type="button"
                    variant={deliveryType === "Pickup" ? "default" : "outline"}
                    onClick={() => setDeliveryType("Pickup")}
                    className="gap-2">
                    <MapPin className="h-4 w-4" />
                    Mississauga Pickup
                  </Button>
                </div>

                <Form {...form}>
                  <form
                    id="resole-address-form"
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name="fName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>First Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Alex" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="lName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Honnold" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input
                                type="email"
                                placeholder="name@example.com"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone</FormLabel>
                            <FormControl>
                              <Input
                                type="tel"
                                placeholder="(416) 555-0199"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Street Address</FormLabel>
                          <FormControl>
                            <Input placeholder="123 Summit Ave" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid gap-3 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="apartment"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Apt / Unit (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="Unit 4B" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>City</FormLabel>
                            <FormControl>
                              <Input placeholder="Mississauga" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name="province"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Province</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Province" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectGroup>
                                  {provinces.map((p) => (
                                    <SelectItem key={p.code} value={p.code}>
                                      {p.name}
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="postal"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Postal Code</FormLabel>
                            <FormControl>
                              <Input placeholder="L5B 2T4" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary Sidebar */}
          <div className="space-y-4 lg:col-span-5">
            <Card>
              <CardHeader className="border-b pb-4">
                <CardTitle className="text-lg">Order Summary</CardTitle>
                <CardDescription>
                  {validShoes.length}{" "}
                  {validShoes.length === 1 ? "pair" : "pairs"} · {deliveryType}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="space-y-3">
                  {validShoes.map((shoe, idx) => {
                    const price =
                      resoleServices.find((s) => s.name === shoe.serviceType)
                        ?.price ?? 45;
                    const brand =
                      shoe.manufacturer === "Other"
                        ? shoe.otherManufacturer
                        : shoe.manufacturer;
                    return (
                      <div
                        key={idx}
                        className="flex items-start justify-between text-sm">
                        <div>
                          <p className="font-medium">
                            {brand} {shoe.model}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Size {shoe.size} · {shoe.serviceType}
                          </p>
                        </div>
                        <Badge variant="secondary">${price}</Badge>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t pt-4 flex items-center justify-between">
                  <span className="font-semibold">Estimated Total</span>
                  <span className="text-xl font-bold">${estimatedTotal}</span>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    type="submit"
                    form="resole-address-form"
                    size="lg"
                    disabled={isLoading}
                    className="w-full">
                    {isLoading ? (
                      <Spinner />
                    ) : (
                      <>
                        Submit Resole Order
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                  <Button asChild variant="ghost" className="w-full gap-1.5">
                    <Link href="/resole-form">
                      <ArrowLeft className="h-4 w-4" />
                      Edit Shoes
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
