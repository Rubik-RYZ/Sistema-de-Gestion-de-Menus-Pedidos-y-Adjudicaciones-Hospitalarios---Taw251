import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlanMenu } from './entities/plan-menu.entity';
import { ElementoMenu } from './entities/elemento-menu.entity';
import { ElementoMenuAlimento } from './entities/elemento-menu-alimento.entity';
import { TipoDieta } from './entities/tipo-dieta.entity';
import { TiempoComida } from './entities/tiempo-comida.entity';
import { CategoriaPreparacion } from './entities/categoria-preparacion.entity';
import { CreatePlanMenuDto } from './dto/create-plan-menu.dto';
import { UpdatePlanMenuDto } from './dto/update-plan-menu.dto';
import { CreateElementoMenuDto } from './dto/create-elemento-menu.dto';
import { CreateElementoMenuAlimentoDto } from './dto/create-elemento-menu-alimento.dto';
@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(PlanMenu)
    private planMenuRepo: Repository<PlanMenu>,
    @InjectRepository(ElementoMenu)
    private elementoMenuRepo: Repository<ElementoMenu>,
    @InjectRepository(ElementoMenuAlimento)
    private elementoAlimentoRepo: Repository<ElementoMenuAlimento>,
    @InjectRepository(TipoDieta)
    private tipoDietaRepo: Repository<TipoDieta>,
    @InjectRepository(TiempoComida)
    private tiempoComidaRepo: Repository<TiempoComida>,
    @InjectRepository(CategoriaPreparacion)
    private categoriaPrepRepo: Repository<CategoriaPreparacion>,
  ) {}
  getTiposDieta() {
    return this.tipoDietaRepo.find();
  }
  getTiemposComida() {
    return this.tiempoComidaRepo.find({ order: { orden: 'ASC' } });
  }
  getCategoriasPreparacion() {
    return this.categoriaPrepRepo.find();
  }
  async findAllPlanes() {
    return this.planMenuRepo.find({
      relations: { tipoDieta: true },
      order: { id: 'DESC' },
    });
  }
  async findOnePlan(id: number) {
    const plan = await this.planMenuRepo.findOne({
      where: { id },
      relations: { tipoDieta: true },
    });
    if (!plan)
      throw new NotFoundException(`Plan de menú con ID ${id} no encontrado.`);
    return plan;
  }
  async createPlan(dto: CreatePlanMenuDto) {
    const plan = this.planMenuRepo.create(dto);
    return this.planMenuRepo.save(plan);
  }
  async updatePlan(id: number, dto: UpdatePlanMenuDto) {
    await this.findOnePlan(id);
    await this.planMenuRepo.update(id, dto);
    return this.findOnePlan(id);
  }
  async removePlan(id: number) {
    const plan = await this.findOnePlan(id);
    plan.activo = false;
    await this.planMenuRepo.save(plan);
    return { message: 'Plan desactivado.' };
  }
  async getElementosByPlan(planId: number, semana?: number) {
    const where: any = { planMenuId: planId };
    if (semana) where.numeroSemana = semana;
    return this.elementoMenuRepo.find({
      where,
      relations: {
        tiempoComida: true,
        categoriaPrep: true,
        ingredientes: true,
      },
      order: { diaSemana: 'ASC', tiempoComidaId: 'ASC', orden: 'ASC' },
    });
  }
  async createElement(dto: CreateElementoMenuDto) {
    await this.findOnePlan(dto.planMenuId);

    const maxOrden = await this.elementoMenuRepo
      .createQueryBuilder('em')
      .select('COALESCE(MAX(em.orden), 0)', 'max')
      .where('em.planMenuId = :planMenuId', { planMenuId: dto.planMenuId })
      .andWhere('em.numeroSemana = :numeroSemana', {
        numeroSemana: dto.numeroSemana,
      })
      .andWhere('em.diaSemana = :diaSemana', { diaSemana: dto.diaSemana })
      .andWhere('em.tiempoComidaId = :tiempoComidaId', {
        tiempoComidaId: dto.tiempoComidaId,
      })
      .getRawOne();

    const siguienteOrden = (maxOrden?.max || 0) + 1;

    const { ingredientes, ...elementoData } = dto;
    const elemento = this.elementoMenuRepo.create({
      ...elementoData,
      orden: siguienteOrden,
    });
    const saved = await this.elementoMenuRepo.save(elemento);
    if (ingredientes && ingredientes.length > 0) {
      const ints = ingredientes.map((ing: any, idx: number) =>
        this.elementoAlimentoRepo.create({
          elementoMenuId: saved.id,
          alimentoId: ing.alimentoId,
          cantidadPorcion: ing.cantidadPorcion || 0,
          orden: ing.orden || idx + 1,
        }),
      );
      await this.elementoAlimentoRepo.save(ints);
    }
    return this.elementoMenuRepo.findOne({
      where: { id: saved.id },
      relations: {
        tiempoComida: true,
        categoriaPrep: true,
        ingredientes: true,
      },
    });
  }
  async updateElemento(id: number, dto: Partial<CreateElementoMenuDto>) {
    const elemento = await this.elementoMenuRepo.findOne({ where: { id } });
    if (!elemento)
      throw new NotFoundException(
        `Elemento de menú con ID ${id} no encontrado.`,
      );

    const { ingredientes, ...elementoData } = dto;
    await this.elementoMenuRepo.update(id, elementoData);
    if (ingredientes) {
      // Borrar ingredientes antiguos y meter los nuevos
      await this.elementoAlimentoRepo.delete({ elementoMenuId: id });
      if (ingredientes.length > 0) {
        const ints = ingredientes.map((ing: any, idx: number) =>
          this.elementoAlimentoRepo.create({
            elementoMenuId: id,
            alimentoId: ing.alimentoId,
            cantidadPorcion: ing.cantidadPorcion || 0,
            orden: ing.orden || idx + 1,
          }),
        );
        await this.elementoAlimentoRepo.save(ints);
      }
    }
    return this.elementoMenuRepo.findOne({
      where: { id },
      relations: {
        tiempoComida: true,
        categoriaPrep: true,
        ingredientes: true,
      },
    });
  }
  async removeElemento(id: number) {
    const elemento = await this.elementoMenuRepo.findOne({ where: { id } });
    if (!elemento)
      throw new NotFoundException(
        `Elemento de menú con ID ${id} no encontrado.`,
      );
    await this.elementoMenuRepo.remove(elemento);
    return { message: 'Elemento eliminado.' };
  }
  async getIngredientesByElemento(elementoId: number) {
    return this.elementoAlimentoRepo.find({
      where: { elementoMenuId: elementoId },
      order: { orden: 'ASC' },
    });
  }
  async addIngrediente(elementoId: number, dto: CreateElementoMenuAlimentoDto) {
    const elemento = await this.elementoMenuRepo.findOne({
      where: { id: elementoId },
    });
    if (!elemento)
      throw new NotFoundException(
        `Elemento con ID ${elementoId} no encontrado.`,
      );
    const ingr = this.elementoAlimentoRepo.create({
      ...dto,
      elementoMenuId: elementoId,
    });
    return this.elementoAlimentoRepo.save(ingr);
  }
  async removeIngrediente(id: number) {
    const ingr = await this.elementoAlimentoRepo.findOne({ where: { id } });
    if (!ingr)
      throw new NotFoundException(`Ingrediente con ID ${id} no encontrado.`);
    await this.elementoAlimentoRepo.remove(ingr);
    return { message: 'Ingrediente eliminado.' };
  }
}
