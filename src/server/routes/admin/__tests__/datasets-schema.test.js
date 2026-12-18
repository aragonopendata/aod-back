'use strict';

/**
 * Tests del alta y la modificación de datasets (POST/PUT /aod/services/admin/dataset)
 * con el esquema nuevo de CKAN (ODA-1960).
 *
 * El módulo `request` se sustituye por un mock que guarda la llamada a CKAN y
 * responde como `package_create` / `package_update`. El pool de BD también es un
 * mock, para no abrir conexiones al cargar el router.
 *
 * NOTA: el logger también es un mock. El real escribe en un fichero rotado de
 * forma asíncrona y este router registra mucho, así que seguiría escribiendo
 * después de terminar los tests.
 */

const express = require('express');
const supertest = require('supertest');

process.env.CKAN_API_BASE_URL = 'http://ckan.test/api/3/action/';

const BASE_URL = '/aod/services/admin';
const DATASET_URL = BASE_URL + '/dataset';
const AUTH = 'jwt-de-prueba:api-key-de-prueba';

// Granularity, data dictionary and data quality stay as extras (decisión del cliente, ODA-1956)
const NEW_FIELDS = ['contact_name'];
const LEGACY_EXTRAS = [
    { key: 'Granularity', value: 'Municipios' },
    { key: 'Data Dictionary', value: 'Descripción propia del diccionario' },
    { key: 'Data Dictionary URL0', value: 'https://ejemplo.es/diccionario1.pdf' },
    { key: 'Data Dictionary URL1', value: 'https://ejemplo.es/diccionario2.pdf' },
    { key: 'Data Quality', value: 'Descripción propia de la calidad' },
    { key: 'Data Quality URL0', value: 'https://ejemplo.es/calidad.pdf' },
];

let ckanRequest;
let app;
let router;

const buildApp = () => {
    ckanRequest = jest.fn((options, callback) => {
        callback(null, { statusCode: 200 }, { success: true, result: { name: options.body.name } });
    });
    jest.isolateModules(() => {
        jest.doMock('request', () => ckanRequest);
        jest.doMock('../../../conf/logger', () => ({
            debug: jest.fn(), info: jest.fn(), notice: jest.fn(), warn: jest.fn(), error: jest.fn(),
        }));
        jest.doMock('../../../db/db-connection', () => ({
            getPool: () => ({ query: jest.fn(), on: jest.fn(), connect: jest.fn() }),
            getCkanPool: () => ({ query: jest.fn() }),
        }));
        router = require('../datasets');
        app = express();
        app.use(express.json());
        app.use(BASE_URL, router);
    });
};

/** Cuerpo completo, como el que envía el front: todas las claves del diccionario. */
const fullDataset = (overrides = {}) => ({
    acces_rights: '',
    applicable_legislation: ['http://data.europa.eu/eli/reg/2008/452/oj'],
    author: null,
    author_email: null,
    conforms_to: [''],
    contact_name: 'Instituto Aragonés de Estadística',
    contact_email: 'iaest@aragon.es',
    contact_url: '',
    frequency: 'anual',
    hvd_category: '',
    isopen: true,
    language: 'es',
    license_id: 'CC-BY-4.0',
    maintainer: null,
    maintainer_email: null,
    name: 'poblacion-prueba-oda1960',
    notes: 'Población por municipio',
    owner_org: 'instituto-aragones-estadistica',
    private: false,
    related_resources: [''],
    spatial: 'aragon',
    spatial_resolution: '',
    state: 'active',
    'tags.name': '',
    temporal: '2026-01-01,2026-12-31',
    associated_documentation: '',
    title: 'Población por municipio',
    type: 'dataset',
    url: null,
    version: 1,
    extras: [{ key: '01_IAEST_Temaestadistico', value: '02 Demografía y población' }, ...LEGACY_EXTRAS],
    groups: [{ name: 'demografia-poblacion' }],
    relationships_as_subject: [],
    relationships_as_object: [],
    ...overrides,
});

const sentToCkan = () => ckanRequest.mock.calls[0][0];

beforeEach(() => {
    buildApp();
});

describe('POST /dataset (package_create)', () => {
    test('envía a CKAN los campos nuevos del esquema con su valor', async () => {
        const dataset = fullDataset();
        const res = await supertest(app).post(DATASET_URL).set('Authorization', AUTH).send(dataset);

        expect(res.body).toMatchObject({ status: 200, success: true });
        expect(ckanRequest).toHaveBeenCalledTimes(1);
        const options = sentToCkan();
        expect(options.url).toBe('http://ckan.test/api/3/action/package_create');
        for (const field of NEW_FIELDS) {
            expect(options.body[field]).toEqual(dataset[field]);
        }
    });

    test('sin alguna de las claves nuevas responde Parámetros incorrectos y no llama a CKAN', async () => {
        const dataset = fullDataset();
        delete dataset.contact_name;
        const res = await supertest(app).post(DATASET_URL).set('Authorization', AUTH).send(dataset);

        expect(res.body).toEqual({ status: 400, error: 'INSERCCIÓN DE DATASETS - Parámetros incorrectos' });
        expect(ckanRequest).not.toHaveBeenCalled();
    });
});

describe('PUT /dataset (package_update)', () => {
    test('envía a CKAN contact_name y los extras de granularidad, diccionario y calidad', async () => {
        const dataset = fullDataset();
        const res = await supertest(app).put(DATASET_URL).set('Authorization', AUTH).send(dataset);

        expect(res.body).toMatchObject({ status: 200, success: true });
        const options = sentToCkan();
        expect(options.url).toBe('http://ckan.test/api/3/action/package_update');
        for (const field of NEW_FIELDS) {
            expect(options.body[field]).toEqual(dataset[field]);
        }
        expect(options.body.extras).toEqual(dataset.extras);
        for (const field of ['granularity', 'data_dictionary_note', 'data_dictionary_url', 'data_quality_note',
            'data_quality_url']) {
            expect(options.body).not.toHaveProperty(field);
        }
    });

    test.each(NEW_FIELDS)('sin la clave %s responde Parámetros incorrectos y no llama a CKAN', async (field) => {
        const dataset = fullDataset();
        delete dataset[field];
        const res = await supertest(app).put(DATASET_URL).set('Authorization', AUTH).send(dataset);

        expect(res.body).toEqual({ status: 400, error: 'ACTUALIZACIÓN DE DATASETS - Parámetros incorrectos' });
        expect(ckanRequest).not.toHaveBeenCalled();
    });

    test('acepta contact_name con valor vacío', async () => {
        const dataset = fullDataset({ contact_name: '' });
        const res = await supertest(app).put(DATASET_URL).set('Authorization', AUTH).send(dataset);

        expect(res.body).toMatchObject({ status: 200, success: true });
        expect(sentToCkan().body.contact_name).toEqual('');
    });

    test('pasa tal cual los valores {name, id} que devuelve package_show', async () => {
        const dataset = fullDataset({
            frequency: { name: 'Anual', id: 'ANNUAL' },
            language: [{ name: 'Español', id: 'SPA' }],
            spatial: [{ name: 'aragon', id: 'http://datos.gob.es/recurso/sector-publico/territorio/Autonomia/Aragon' }],
            hvd_category: [],
        });
        await supertest(app).put(DATASET_URL).set('Authorization', AUTH).send(dataset);

        const body = sentToCkan().body;
        expect(body.frequency).toEqual(dataset.frequency);
        expect(body.language).toEqual(dataset.language);
        expect(body.spatial).toEqual(dataset.spatial);
        expect(body.hvd_category).toEqual([]);
    });

    test('descarta las claves que no están en el diccionario', async () => {
        const dataset = fullDataset({ campo_desconocido: 'x', id: 'abc' });
        await supertest(app).put(DATASET_URL).set('Authorization', AUTH).send(dataset);

        const body = sentToCkan().body;
        expect(body).not.toHaveProperty('campo_desconocido');
        expect(body).not.toHaveProperty('id');
    });
});

describe('createAndCleanDatasetDict', () => {
    test('devuelve false si el cuerpo no es un objeto, sin lanzar excepción', () => {
        expect(router.createAndCleanDatasetDict(null)).toBe(false);
    });
});
