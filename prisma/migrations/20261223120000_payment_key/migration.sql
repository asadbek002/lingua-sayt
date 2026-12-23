-- CreateTable
CREATE TABLE "PaymentKey" (
    "provider" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "basedOn" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentKey_pkey" PRIMARY KEY ("provider")
);
