import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Alimento } from './entities/alimento.entity';
import { AlimentoUm } from './entities/alimento-um.entity';
import { CategoriaAlimento } from './entities/categoria-alimento.entity';
import { UnidadMedida } from './entities/unidad-medida.entity';
import { CreateAlimentoDto } from './dto/create-alimento.dto';
import { UpdateAlimentoDto } from './dto/update-alimento.dto';

@Injectable()
export class AlimentosService {
  constructor(
    @InjectRepository(Alimento)
    private alimentoRepository: Repository<Alimento>,
    @InjectRepository(CategoriaAlimento)
    private categoriaRepository: Repository<CategoriaAlimento>,
    @InjectRepository(UnidadMedida)
    private unidadMedidaRepository: Repository<UnidadMedida>,
    private dataSource: DataSource,
  ) {}

  async getCategorias() {
    return this.categoriaRepository.find();
  }

  async getUnidades() {
    return this.unidadMedidaRepository.find();
  }

  async create(createAlimentoDto: CreateAlimentoDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { alimentosUm, ...alimentoData } = createAlimentoDto;

      const existe = await queryRunner.manager.findOne(Alimento, {
        where: { codigo: alimentoData.codigo },
      });
      if (existe) {
        throw new BadRequestException('El código del alimento ya existe.');
      }

      const nuevoAlimento = queryRunner.manager.create(Alimento, alimentoData);
      const alimentoGuardado = await queryRunner.manager.save(nuevoAlimento);

      if (alimentosUm && alimentosUm.length > 0) {
        const alimentosUmEntities = alimentosUm.map((u) =>
          queryRunner.manager.create(AlimentoUm, {
            ...u,
            alimentoId: alimentoGuardado.id,
          }),
        );
        await queryRunner.manager.save(alimentosUmEntities);
      }

      await queryRunner.commitTransaction();
      return this.findOne(alimentoGuardado.id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll() {
    return this.alimentoRepository.find({
      relations: { categoria: true, alimentosUm: { unidadMedida: true } },
    });
  }

  async findOne(id: number) {
    const alimento = await this.alimentoRepository.findOne({
      where: { id },
      relations: { categoria: true, alimentosUm: { unidadMedida: true } },
    });
    if (!alimento) {
      throw new NotFoundException(`Alimento con ID ${id} no encontrado.`);
    }
    return alimento;
  }

  async update(id: number, updateAlimentoDto: UpdateAlimentoDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { alimentosUm, ...alimentoData } = updateAlimentoDto;

      const alimento = await queryRunner.manager.findOne(Alimento, {
        where: { id },
      });
      if (!alimento) {
        throw new NotFoundException(`Alimento con ID ${id} no encontrado.`);
      }

      await queryRunner.manager.update(Alimento, id, alimentoData);

      if (alimentosUm) {
        await queryRunner.manager.delete(AlimentoUm, { alimentoId: id });

        if (
          updateAlimentoDto.alimentosUm &&
          updateAlimentoDto.alimentosUm.length > 0
        ) {
          const alimentosUmEntities = updateAlimentoDto.alimentosUm.map((u) =>
            queryRunner.manager.create(AlimentoUm, {
              ...u,
              alimentoId: id,
            }),
          );
          await queryRunner.manager.save(alimentosUmEntities);
        }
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
    const alimento = await this.findOne(id);
    alimento.activo = false;
    await this.alimentoRepository.save(alimento);
    return { message: 'Alimento desactivado correctamente.' };
  }
}
