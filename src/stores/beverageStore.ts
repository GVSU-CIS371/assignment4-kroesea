import { defineStore } from "pinia";
import {
  BaseBeverageType,
  CreamerType,
  SyrupType,
  BeverageType,
} from "../types/beverage";
import tempretures from "../data/tempretures.json";
import db from "../firebase.ts";
import {
  collection,
  getDocs,
  addDoc,
} from "firebase/firestore";

export const useBeverageStore = defineStore("BeverageStore", {
  state: () => ({
    temps: tempretures,
    currentTemp: tempretures[0],
    bases: [] as BaseBeverageType[],
    currentBase: null as BaseBeverageType | null,
    syrups: [] as SyrupType[],
    currentSyrup: null as SyrupType | null,
    creamers: [] as CreamerType[],
    currentCreamer: null as CreamerType | null,
    beverages: [] as BeverageType[],
    currentBeverage: null as BeverageType | null,
    currentName: "",
  }),

  actions: {
    async init() {
      const basesRef = collection(db, "bases");
      const basesSnapshot = await getDocs(basesRef);
      this.bases = basesSnapshot.docs.map(doc => doc.data() as BaseBeverageType);

      const creamersRef = collection(db, "creamers");
      const creamersSnapshot = await getDocs(creamersRef);
      this.creamers = creamersSnapshot.docs.map(doc => doc.data() as CreamerType);

      const syrupsRef = collection(db, "syrups");
      const syrupsSnapshot = await getDocs(syrupsRef);
      this.syrups = syrupsSnapshot.docs.map(doc => doc.data() as SyrupType);

      const beveragesRef = collection(db, "beverages");
      const beveragesSnapshot = await getDocs(beveragesRef);
      this.beverages = beveragesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as BeverageType));

      if (this.bases.length > 0) this.currentBase = this.bases[0];
      if (this.creamers.length > 0) this.currentCreamer = this.creamers[0];
      if (this.syrups.length > 0) this.currentSyrup = this.syrups[0];
    },

    async makeBeverage() {
      if (!this.currentName.trim()) return;
      if (!this.currentBase || !this.currentCreamer || !this.currentSyrup) return;

      const newBeverage: BeverageType = {
        name: this.currentName,
        temp: this.currentTemp,
        base: this.currentBase,
        creamer: this.currentCreamer,
        syrup: this.currentSyrup,
      };

      const beveragesRef = collection(db, "beverages");
      const docRef = await addDoc(beveragesRef, newBeverage);
      newBeverage.id = docRef.id;
      this.beverages.push(newBeverage);
      this.currentName = "";
    },

    showBeverage(beverage: BeverageType) {
      this.currentName = beverage.name;
      this.currentTemp = beverage.temp;
      this.currentBase = beverage.base;
      this.currentCreamer = beverage.creamer;
      this.currentSyrup = beverage.syrup;
    },
  },
});