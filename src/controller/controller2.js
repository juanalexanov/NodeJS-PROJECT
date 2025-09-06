const { QueryTypes } = require('sequelize');
const sequelize  = require('../databases/connection.js');
const Joi = require('joi').extend(require("@joi/date"));
const axios = require('axios').default;
const API_URL = 'https://pokeapi.co/api/v2';



const getSearchAPI = async (req, res) => {
    const search_name = req.query.search_name;
    if(!search_name){
        return res.status(400).json({
            message: "Nama harus diisi"
        });
    }
    try{
        const response = await axios.get(`${API_URL}/pokemon/${search_name}`);
        const data = response.data;
        
        const url = data.types[0].type.url;
        const response2 = await axios.get(url);
        const damage_relations = response2.data.damage_relations;

        const doubledamage = damage_relations.double_damage_to;
        let doubledamageto = [];
        if(doubledamage){
            doubledamageto = doubledamage.map(ck => ck.name);
        }
        const doubledamagefrom = damage_relations.double_damage_from;
        let doubledamagefromto = [];
        if(doubledamagefrom){
            doubledamagefromto = doubledamagefrom.map(ck => ck.name);
        }

        const halfdamage = damage_relations.half_damage_to;
        let halfdamageto = [];
        if(halfdamage){
            halfdamageto = halfdamage.map(ck => ck.name);
        }

        const halfdamagefrom = damage_relations.half_damage_from;
        let halfdamagefromto = [];
        if(halfdamagefrom){
            halfdamagefromto = halfdamagefrom.map(ck => ck.name);
        }

        const noeffect = damage_relations.no_damage_to;
        let noeffectto = [];
        if(noeffect){
            noeffectto = noeffect.map(ck => ck.name);
        }

        const noeffectfrom = damage_relations.no_damage_from;
        let noeffectfromto = [];
        if(noeffectfrom){
            noeffectfromto = noeffectfrom.map(ck => ck.name);
        }

        const normaldamagefrom = damage_relations.normal_damage_from;
        let normaldamagefromto = [];
        if(normaldamagefrom){
            normaldamagefromto = normaldamagefrom.map(ck => ck.name);
        }


        const normaldamage = damage_relations.normal_damage_to;
        let normaldamageto = [];
        if(normaldamage){
            normaldamageto = normaldamage.map(ck => ck.name);
        }

        const pokemon = {
            double_damage:{
                to: doubledamageto,
                from: doubledamagefromto
            },
            normal_damage:{
                to: normaldamageto,
                from: normaldamagefromto
            },
            half_damage:{
                to: halfdamageto,
                from: halfdamagefromto
            },
            no_damage:{
                to: noeffectto,
                from: noeffectfromto
            }
        }

        const pokemon2 = {
            id: data.id,
            name: data.name,
            type: data.types.map(ck => ck.type.name).join(','),
            stat:{
                hp: data.stats[0].base_stat,
                attack: data.stats[1].base_stat,
                defense: data.stats[2].base_stat,
                "special-attack": data.stats.find(ck => ck.stat.name == "special-attack").base_stat,
                "special-defense": data.stats.find(ck => ck.stat.name == "special-defense").base_stat,
                speed: data.stats.find(ck=>ck.stat.name==='speed').base_stat
            },
            pokemon : pokemon
        }
        return res.status(200).json(pokemon2);

    }catch(err){
        console.log(err);
        return res.status(500).json({
            message: err.tostring()
        });
    }
}




module.exports = {
    getSearchAPI
}