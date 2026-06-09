import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Preparacion } from './entities/preparacion.entity';
import { PreparacionAlimento } from './entities/preparacion-alimento.entity';
import { CategoriaPreparacion } from './entities/categoria-preparacion.entity';
import { TipoDieta } from './entities/tipo-dieta.entity';
import { TiempoComida } from './entities/tiempo-comida.entity';
import { CreatePreparacionDto } from './dto/create-preparacion.dto';
import { UpdatePreparacionDto } from './dto/update-preparacion.dto';

@Injectable()
export class PreparacionesService {
  constructor(
    @InjectRepository(Preparacion)
    private preparacionRepository: Repository<Preparacion>,
    @InjectRepository(CategoriaPreparacion)
    private categoriaRepository: Repository<CategoriaPreparacion>,
    @InjectRepository(TipoDieta)
    private tipoDietaRepository: Repository<TipoDieta>,
    @InjectRepository(TiempoComida)
    private tiempoComidaRepository: Repository<TiempoComida>,
    private dataSource: DataSource,
  ) {}

  async getCategorias() {
    return this.categoriaRepository.find();
  }

  async getTiposDieta() {
    return this.tipoDietaRepository.find();
  }

  async getTiemposComida() {
    return this.tiempoComidaRepository.find({ order: { orden: 'ASC' } });
  }

  async create(createPreparacionDto: CreatePreparacionDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { ingredientes, ...prepData } = createPreparacionDto;

      const nuevaPrep = queryRunner.manager.create(Preparacion, prepData);
      const prepGuardada = await queryRunner.manager.save(nuevaPrep);

      if (ingredientes && ingredientes.length > 0) {
        const prepAlimentos = ingredientes.map((ing) =>
          queryRunner.manager.create(PreparacionAlimento, {
            ...ing,
            preparacionId: prepGuardada.id,
          }),
        );
        await queryRunner.manager.save(prepAlimentos);
      }

      await queryRunner.commitTransaction();
      return this.findOne(prepGuardada.id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll() {
    return this.preparacionRepository.find({
      relations: { categoria: true, ingredientes: { alimento: true } },
    });
  }

  async findOne(id: number) {
    const prep = await this.preparacionRepository.findOne({
      where: { id },
      relations: { categoria: true, ingredientes: { alimento: true } },
    });
    if (!prep) {
      throw new NotFoundException(`Preparación con ID ${id} no encontrada.`);
    }
    return prep;
  }

  async update(id: number, updatePreparacionDto: UpdatePreparacionDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { ingredientes, ...prepData } = updatePreparacionDto;

      const prep = await queryRunner.manager.findOne(Preparacion, {
        where: { id },
      });
      if (!prep) {
        throw new NotFoundException(`Preparación con ID ${id} no encontrada.`);
      }

      await queryRunner.manager.update(Preparacion, id, prepData);

      if (ingredientes) {
        await queryRunner.manager.delete(PreparacionAlimento, {
          preparacionId: id,
        });

        const prepAlimentos = ingredientes.map((ing) =>
          queryRunner.manager.create(PreparacionAlimento, {
            ...ing,
            preparacionId: id,
          }),
        );
        await queryRunner.manager.save(prepAlimentos);
      }

      await queryRunner.commitTransaction();
      return this.findOne(id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: number) {
    const prep = await this.findOne(id);
    prep.activo = false;
    await this.preparacionRepository.save(prep);
    return { message: 'Preparación desactivada correctamente.' };
  }
}
