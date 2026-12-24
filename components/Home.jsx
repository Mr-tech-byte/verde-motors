"use client";

import { useCallback, useState } from "react";
import SmoothScroll, { useSmoothScroll } from "@/components/SmoothScroll";
import CustomCursor from "@/components/CustomCursor";
import ScrollProgress from "@/components/ScrollProgress";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Manifesto from "@/components/Manifesto";
import CategoryShowcase from "@/components/CategoryShowcase";
import Catalog from "@/components/Catalog";
import Configurator from "@/components/Configurator";
import TestDrive from "@/components/TestDrive";
import Footer from "@/components/Footer";
import { CONFIGURATOR_MODELS } from "@/lib/data";

function Showroom() {
  const { scrollTo } = useSmoothScroll();
  const [configModelId, setConfigModelId] = useState(
    CONFIGURATOR_MODELS[0].id,
  );
  const [testDriveRequest, setTestDriveRequest] = useState({
    model: CONFIGURATOR_MODELS[0].name,
    token: 0,
  });

  /**
   * Catalog card → Configurator. Non-configurable catalogue variants
   * (e.g. APEX RS) fall back to their base family model.
   */
  const handleConfigure = useCallback(
    (car) => {
      const match =
        CONFIGURATOR_MODELS.find((model) => model.id === car.id) ||
        CONFIGURATOR_MODELS.find((model) => model.variant === car.variant) ||
        CONFIGURATOR_MODELS[0];
      setConfigModelId(match.id);
      scrollTo("#configurator", { duration: 1.4 });
    },
    [scrollTo],
  );

  /** Configurator CTA → Test-drive form, pre-filled with the chosen model. */
  const handleTestDrive = useCallback(
    (modelName) => {
      setTestDriveRequest((previous) => ({
        model: modelName || previous.model,
        token: previous.token + 1,
      }));
      scrollTo("#test-drive", { duration: 1.4 });
    },
    [scrollTo],
  );

  return (
    <>
      <a className="skip-link" href="#main">
        Перейти к содержанию
      </a>
      <ScrollProgress />
      <CustomCursor />
      <Navbar />

      <main id="main">
        <Hero />
        <Manifesto />
        <CategoryShowcase />
        <Catalog onConfigure={handleConfigure} />
        <Configurator
          modelId={configModelId}
          onModelChange={setConfigModelId}
          onTestDrive={handleTestDrive}
        />
        <TestDrive
          selectedModel={testDriveRequest.model}
          requestToken={testDriveRequest.token}
        />
      </main>

      <Footer />
    </>
  );
}

export default function Home() {
  return (
    <SmoothScroll>
      <Showroom />
    </SmoothScroll>
  );
}
