"use client";

import { Flower, MessageCircleHeart, Ribbon, Coins, BriefcaseBusiness, Wheat, Sparkles, Star, Sunrise, Moon, Hash, Hand, Hexagon, Flame, MoonStar, Coffee, Heart, HeartHandshake, Layers, Orbit, FlameKindling, Sparkle, Wind, BookOpen, Gem, Sun, Swords, Clover, Axe, Diamond, Egg, Pyramid, Bean, Infinity as Infinito, LibraryBig as Archivo, Flower2, Users, CalendarDays, Type, Grid3x3, Crown, Spade, CircleHelp, Compass, Feather, Activity, ScanFace, Binary, Zap, Hourglass, SunMoon } from "lucide-react";
import type { IconoCatalogo as Clave } from "@/lib/catalogo";

const ICONOS = { tarot: Sparkles, astral: Star, hoy: Sunrise, horoscopo: Moon, luna: Orbit, numerologia: Hash, quiromancia: Hand, iching: Hexagon, chino: Flame, suenos: MoonStar, chocolate: Coffee, velas: FlameKindling, aura: Sparkle, tabaco: Wind, compatibilidad: Heart, sinastria: HeartHandshake, cruce: Layers, rituales: BookOpen, piedras: Gem, revolucion: Sun, baraja: Swords, lenormand: Clover, runas: Axe, pendulo: Diamond, cafe: Bean, huevo: Egg, maya: Pyramid, vidas: Infinito, akashicos: Archivo, kundli: Flower2, milan: Users, weton: CalendarDays, jodoh: HeartHandshake, abjad: Type, yildizname: Star, geomancia: Grid3x3, marsella: Crown, iskambil: Spade, siono: CircleHelp, ascendente: Compass, nombres: Heart, angeles: Feather, biorritmo: Activity, firasa: ScanFace, endulzamiento: Ribbon, prosperidad: Coins, trabajo: BriefcaseBusiness, abundancia: Wheat, amor: Flower, mensaje: MessageCircleHeart, ank: Binary, manglik: Zap, sadesati: Hourglass, rashifal: SunMoon } as const;

export function IconoCatalogo({ clave, className = "h-4 w-4" }: { clave: Clave; className?: string }) {
  const Icono = ICONOS[clave];
  return <Icono className={className} aria-hidden />;
}
