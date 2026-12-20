import * as service from '../services/listings.service.js';
export async function list(req,res) { res.json(await service.list(req.query)); }
export async function get(req,res) { res.json(await service.get(req.params.id)); }
export async function create(req,res) { const item = await service.create(req.validated); res.location(`/api/listings/${item.id}`).status(201).json(item); }
export async function update(req,res) { res.json(await service.update(req.params.id,req.validated,req.method === 'PATCH')); }
export async function remove(req,res) { await service.remove(req.params.id); res.status(204).end(); }
export async function stats(req,res) { res.json(await service.stats()); }
export async function requestViewing(req,res) { res.status(201).json(await service.requestViewing(req.params.id,req.validated)); }
