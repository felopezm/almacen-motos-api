-- CreateTable
CREATE TABLE "productos" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(120) NOT NULL,
    "descripcion" VARCHAR(500) NOT NULL,
    "precio" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "productos_pkey" PRIMARY KEY ("id")
);
