import { $ } from './dom.js';
import { global, save, seededRandom, webWorker, keyMultiplier, keyMap, srSpeak, sizeApproximation, p_on, support_on, int_on, gal_on, spire_on, tmp_vars, setupStats, callback_queue, decayPerks, writeSave, writeBackup } from './vars.js';
import { loc } from './locale.js';
import { timeCheck, timeFormat, vBind, popover, clearPopper, togglePopover, flib, tagEvent, clearElement, costMultiplier, darkEffect, genCivName, powerModifier, powerCostMod, calcPrestige, adjustCosts, modRes, messageQueue, buildQueue, format_emblem, shrineBonusActive, calc_mastery, calcPillar, calcGenomeScore, genomeScale, getShrineBonus, eventActive, easterEgg, getHalloween, trickOrTreat, deepClone, hoovedRename, get_qlevel, techEra, actionReqs, poolStock, poolHeld, poolCap, actionPool, modalCloseButton , resName, techCategoryName } from './functions.js';
import { unlockAchieve, challengeIcon, alevel, universeAffix, checkAdept } from './achieve.js';
import { races, traits, genus_def, neg_roll_traits, randomMinorTrait, cleanAddTrait, combineTraits, biomes, planetTraits, setJType, altRace, setTraitRank, setImitation, shapeShift, basicRace, fathomCheck, traitCostMod, renderSupernatural, citizenDeath, traitRank, syncGenes, geneBonus, grantRandomMinorTrait, geneVars, grantEvolveGenes, layoutStrand, markFanaticTrait} from './races.js';
import { defineResources, unlockCrates, unlockContainers, crateValue, containerValue, galacticTrade, spatialReasoning, resource_values, initResourceTabs, marketItem, containerItem, tradeSummery, faithBonus, templePlasmidBonus, faithTempleCount, showZoneFor } from './resources.js';
import { loadFoundry, defineJobs, jobScale, jobStack, workerScale, job_data, hugeScale } from './jobs.js';
import { loadIndustry, defineIndustry, nf_resources, gridDefs, addSmelter, factoryData, cancelRituals } from './industry.js';
import { defineGovernment, defineGarrison, buildGarrison, commisionGarrison, foreignGov, armyRating, garrisonSize, govEffect } from './civics.js';
import { spaceTech, interstellarTech, galaxyTech, incrementStruct, universe_affixes, renderSpace, piracy, fuel_adjust, isStargateOn, spaceSectors, checkRequirements, planetName } from './space.js';
import { renderFortress, fortressTech, warlordSetup } from './portal.js';
import { edenicTech, renderEdenic } from './edenic.js';
import { tauCetiTech, renderTauCeti, loneSurvivor, detectorTemplate } from './truepath.js';
import { arpa, gainGene, gainBlood } from './arpa.js';
import { production, highPopAdjust, hugeAdjust, infiltratorFactor } from './prod.js';
import { techList, techPath } from './tech.js';
import { defineGovernor, govActive, removeTask, gov_tasks } from './governor.js';
import { bioseed, blast_away } from './resets.js';
import { loadTab } from './index.js';
import { undergroundTech, surfaceTech, renderUnderground, renderSurface, fightLogModal, thrusterOrbitProjection, fossilCount, refundUnderground } from './iceage.js';
import { partitioned, supplyOf, supplyPool, poolMod, regAmount, regMax, syncTotal, drawPools, ANYWHERE } from './supply.js';

export const actions = {
    evolution: {
        rna: {
            id: 'evolution-rna',
            title(){ return loc('resource_RNA_name'); },
            desc(){
                let rna = global.race['rapid_mutation'] ? 2 : 1;
                return loc('evo_rna',[rna]);
            },
            condition(){ return global.resource.hasOwnProperty('RNA') && global.resource.RNA.display && !global.race['evoFinalMenu']; },
            action(args){
                if(global['resource']['RNA'].amount < global['resource']['RNA'].max){
                    modRes('RNA',global.race['rapid_mutation'] ? 2 : 1,true);
                }
                return false;
            },
            queue_complete(){ return 0; }
        },
        dna: {
            id: 'evolution-dna',
            title(){ return loc('evo_dna_title'); },
            desc(){ return loc('evo_dna_desc'); },
            condition(){ return global.resource.hasOwnProperty('DNA') && global.resource.DNA.display && global.resource.DNA.amount < global.resource.DNA.max && !global.race['evoFinalMenu']; },
            cost: { RNA(){ return 2; } },
            action(args){
                if (global['resource']['RNA'].amount >= 2 && global['resource']['DNA'].amount < global['resource']['DNA'].max){
                    modRes('RNA',-2,true);
                    modRes('DNA',1,true);
                }
                return false;
            },
            effect: loc('evo_dna_effect'),
            queue_complete(){ return 0; }
        },
        membrane: {
            id: 'evolution-membrane',
            title(){ return loc('evo_membrane_title'); },
            desc(){ return loc('evo_membrane_desc'); },
            condition(){ return global.evolution.hasOwnProperty('membrane') && !global.race['evoFinalMenu']; },
            cost: { RNA(r={}){ return evolveCosts('membrane',2,2,r.offset); } },
            effect(){
                let effect = global.evolution['mitochondria'] ? global.evolution['mitochondria'].count * 5 + 5 : 5;
                return loc('evo_membrane_effect',[effect]);
            },
            action(args){
                if (payCosts(this)){
                    global['resource']['RNA'].max += global.evolution['mitochondria'] ? global.evolution['mitochondria'].count * 5 + 5 : 5;
                    global.evolution.membrane.count++;
                    return true;
                }
                return false;
            }
        },
        organelles: {
            id: 'evolution-organelles',
            title(){ return loc('evo_organelles_title'); },
            desc(){ return loc('evo_organelles_desc'); },
            condition(){ return global.evolution.hasOwnProperty('organelles') && !global.race['evoFinalMenu']; },
            cost: {
                RNA(r={}){ return evolveCosts('organelles',12,8,r.offset); },
                DNA(r={}){ return evolveCosts('organelles',4,4,r.offset); }
            },
            effect(){
                let rna = global.race['rapid_mutation'] ? 2 : 1;
                if (global.tech['evo'] && global.tech.evo >= 2){
                    rna++;
                }
                return loc('evo_organelles_effect',[rna]);
            },
            action(args){
                if (payCosts(this)){
                    global.evolution.organelles.count++;
                    return true;
                }
                return false;
            }
        },
        nucleus: {
            id: 'evolution-nucleus',
            title(){ return loc('evo_nucleus_title'); },
            desc(){ return loc('evo_nucleus_desc'); },
            condition(){ return global.evolution.hasOwnProperty('nucleus') && !global.race['evoFinalMenu']; },
            cost: {
                RNA(r={}){ return evolveCosts('nucleus',38, global.tech['evo'] && global.tech.evo >= 4 ? 16 : 32, r.offset ); },
                DNA(r={}){ return evolveCosts('nucleus',18, global.tech['evo'] && global.tech.evo >= 4 ? 12 : 16, r.offset ); }
            },
            effect(){
                let dna = (global.tech['evo'] && global.tech.evo >= 5) ? 2 : 1;
                return loc('evo_nucleus_effect',[dna]);
            },
            action(args){
                if (payCosts(this)){
                    global.evolution.nucleus.count++;
                    return true;
                }
                return false;
            }
        },
        eukaryotic_cell: {
            id: 'evolution-eukaryotic_cell',
            title(){ return loc('evo_eukaryotic_title'); },
            desc(){ return loc('evo_eukaryotic_desc'); },
            condition(){ return global.evolution.hasOwnProperty('eukaryotic_cell') && !global.race['evoFinalMenu']; },
            cost: {
                RNA(r={}){ return evolveCosts('eukaryotic_cell',20,20,r.offset); },
                DNA(r={}){ return evolveCosts('eukaryotic_cell',40,12,r.offset); }
            },
            effect(){
                let effect = global.evolution['mitochondria'] ? global.evolution['mitochondria'].count * 10 + 10 : 10;
                return loc('evo_eukaryotic_effect',[effect]);
            },
            action(args){
                if (payCosts(this)){
                    global.evolution.eukaryotic_cell.count++;
                    global['resource']['DNA'].max += global.evolution['mitochondria'] ? global.evolution['mitochondria'].count * 10 + 10 : 10;
                    return true;
                }
                return false;
            }
        },
        mitochondria: {
            id: 'evolution-mitochondria',
            title(){ return loc('evo_mitochondria_title'); },
            desc(){ return loc('evo_mitochondria_desc'); },
            condition(){ return global.evolution.hasOwnProperty('mitochondria') && !global.race['evoFinalMenu']; },
            cost: {
                RNA(r={}){ return evolveCosts('mitochondria',75,50,r.offset); },
                DNA(r={}){ return evolveCosts('mitochondria',65,35,r.offset); }
            },
            effect: loc('evo_mitochondria_effect'),
            action(args){
                if (payCosts(this)){
                    global.evolution.mitochondria.count++;
                    return true;
                }
                return false;
            }
        },
        sexual_reproduction: {
            id: 'evolution-sexual_reproduction',
            title(){ return loc('evo_sexual_reproduction_title'); },
            desc(){ return loc('evo_sexual_reproduction_desc'); },
            reqs: { evo: 1 },
            grant: ['evo',2],
            condition(){ return global.tech['evo'] && global.tech.evo === 1; },
            cost: {
                DNA(){ return 150; }
            },
            effect: loc('evo_sexual_reproduction_effect'),
            action(args){
                if (payCosts(this)){
                    global.evolution['final'] = 20;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 1 ? 1 : 0;}
        },
        phagocytosis: {
            id: 'evolution-phagocytosis',
            title(){ return loc('evo_phagocytosis_title'); },
            desc(){ return loc('evo_phagocytosis_desc'); },
            reqs: { evo: 2 },
            grant: ['evo',3],
            condition(){ return global.tech['evo'] && global.tech.evo === 2; },
            cost: {
                DNA(){ return 175; }
            },
            effect: loc('evo_phagocytosis_effect'),
            action(args){
                if (payCosts(this)){
                    global.tech['evo_animal'] = 1;
                    global.evolution['final'] = 40;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 2 ? 1 : 0; }
        },
        chloroplasts: {
            id: 'evolution-chloroplasts',
            title(){ return global.evolution['gselect'] ? loc('genelab_genus_plant') : loc('evo_chloroplasts_title'); },
            desc(){ return loc('evo_chloroplasts_desc'); },
            reqs: { evo: 2 },
            grant: ['evo',3],
            condition(){ return genus_condition(2); },
            cost: {
                DNA(){ return 175; }
            },
            effect(){ return global.city.biome === 'hellscape' && global.race.universe !== 'evil' ? `<div>${loc('evo_chloroplasts_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_chloroplasts_effect'); },
            action(args){
                if (payCosts(this)){
                    if (global.evolution['gselect']){
                        global.tech['evo'] = 7;
                        global.tech['evo_plant'] = 2;
                        global.evolution['final'] = 100;
                    }
                    else {
                        global.tech['evo_plant'] = 1;
                        global.evolution['final'] = 40;
                    }
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 2 ? 1 : 0; },
            emblem(){ return format_emblem('genus_plant'); }
        },
        chitin: {
            id: 'evolution-chitin',
            title(){ return global.evolution['gselect'] ? loc('genelab_genus_fungi') : loc('evo_chitin_title'); },
            desc(){ return loc('evo_chitin_desc'); },
            reqs: { evo: 2 },
            grant: ['evo',3],
            condition(){ return genus_condition(2); },
            cost: {
                DNA(){ return 175; }
            },
            effect(){ return global.city.biome === 'hellscape' && global.race.universe !== 'evil' ? `<div>${loc('evo_chitin_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_chitin_effect'); },
            action(args){
                if (payCosts(this)){
                    if (global.evolution['gselect']){
                        global.tech['evo'] = 7;
                        global.tech['evo_fungi'] = 2;
                        global.evolution['final'] = 100;
                    }
                    else {
                        global.tech['evo_fungi'] = 1;
                        global.evolution['final'] = 40;
                    }
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 2 ? 1 : 0; },
            emblem(){ return format_emblem('genus_fungi'); }
        },
        exterminate: {
            id: 'evolution-exterminate',
            title(){ return global.evolution['gselect'] ? loc('genelab_genus_synthetic') : loc('evo_exterminate_title'); },
            desc(){ return loc('evo_exterminate_desc'); },
            reqs: { evo: 2 },
            grant: ['evo',7],
            condition(){
                return genus_condition(2) && global.stats.achieve['obsolete'] && global.stats.achieve.obsolete.l >= 5;
            },
            cost: {
                DNA(){ return 200; }
            },
            effect(){ return loc('evo_exterminate_effect'); },
            action(args){
                if (payCosts(this)){
                    global.tech['evo_synthetic'] = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 2 ? 1 : 0; },
            emblem(){ return format_emblem('genus_synthetic'); }
        },
        multicellular: {
            id: 'evolution-multicellular',
            title(){ return loc('evo_multicellular_title'); },
            desc(){ return loc('evo_multicellular_desc'); },
            reqs: { evo: 3 },
            grant: ['evo',4],
            condition(){ return global.tech['evo'] && global.tech.evo === 3; },
            cost: {
                DNA(){ return 200; }
            },
            effect: loc('evo_multicellular_effect'),
            action(args){
                if (payCosts(this)){
                    global.evolution['final'] = 60;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 3 ? 1 : 0; }
        },
        spores: {
            id: 'evolution-spores',
            title(){ return loc('evo_spores_title'); },
            desc(){ return loc('evo_spores_desc'); },
            reqs: { evo: 4, evo_fungi: 1 },
            grant: ['evo',5],
            condition(){ return global.tech['evo'] && global.tech.evo === 4; },
            cost: {
                DNA(){ return 230; }
            },
            effect: loc('evo_nucleus_boost'),
            action(args){
                if (payCosts(this)){
                    global.evolution['final'] = 80;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 4 ? 1 : 0; }
        },
        poikilohydric: {
            id: 'evolution-poikilohydric',
            title(){ return loc('evo_poikilohydric_title'); },
            desc(){ return loc('evo_poikilohydric_desc'); },
            reqs: { evo: 4, evo_plant: 1 },
            grant: ['evo',5],
            condition(){ return global.tech['evo'] && global.tech.evo === 4; },
            cost: {
                DNA(){ return 230; }
            },
            effect: loc('evo_nucleus_boost'),
            action(args){
                if (payCosts(this)){
                    global.evolution['final'] = 80;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 4 ? 1 : 0; }
        },
        bilateral_symmetry: {
            id: 'evolution-bilateral_symmetry',
            title(){ return loc('evo_bilateral_symmetry_title'); },
            desc(){ return loc('evo_bilateral_symmetry_desc'); },
            reqs: { evo: 4, evo_animal: 1 },
            grant: ['evo',5],
            condition(){ return global.tech['evo'] && global.tech.evo === 4; },
            cost: {
                DNA(){ return 230; }
            },
            effect: loc('evo_nucleus_boost'),
            action(args){
                if (payCosts(this)){
                    global.evolution['final'] = 80;
                    global.tech['evo_insectoid'] = 1;
                    global.tech['evo_mammals'] = 1;
                    global.tech['evo_eggshell'] = 1;
                    global.tech['evo_eldritch'] = 1;
                    global.tech['evo_aquatic'] = 1;
                    global.tech['evo_fey'] = 1;
                    global.tech['evo_sand'] = 1;
                    global.tech['evo_heat'] = 1;
                    global.tech['evo_polar'] = 1;
                    global.tech['evo_primordial'] = 1;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 4 ? 1 : 0; }
        },
        bryophyte: {
            id: 'evolution-bryophyte',
            title(){ return loc('evo_bryophyte_title'); },
            desc(){ return loc('evo_bryophyte_desc'); },
            reqs: { evo: 5 },
            grant: ['evo',7],
            condition(){
                let allowed = global.tech['evo_plant'] || global.tech['evo_fungi'] ? true : false;
                return allowed && genus_condition(5);
            },
            cost: {
                DNA(){ return 260; }
            },
            effect: loc('evo_bryophyte_effect'),
            action(args){
                if (payCosts(this)){
                    global.evolution['final'] = 100;
                    if (global.tech['evo_fungi']){
                        global.tech['evo_fungi'] = 2;
                    }
                    if (global.tech['evo_plant']){
                        global.tech['evo_plant'] = 2;
                    }
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 5 ? 1 : 0; }
        },
        athropods: {
            id: 'evolution-athropods',
            title(){ return loc('evo_athropods_title'); },
            desc(){ return loc('evo_athropods_desc'); },
            reqs: { evo: 5, evo_insectoid: 1 },
            grant: ['evo',7],
            condition(){ return genus_condition(5); },
            cost: {
                DNA(){ return 260; }
            },
            effect(){ return global.city.biome === 'hellscape' && global.race.universe !== 'evil' ? `<div>${loc('evo_athropods_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_athropods_effect'); },
            action(args){
                if (payCosts(this)){
                    global.tech.evo_insectoid = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 5 ? 1 : 0; },
            emblem(){ return format_emblem('genus_insectoid'); }
        },
        mammals: {
            id: 'evolution-mammals',
            title(){ return loc('evo_mammals_title'); },
            desc(){ return loc('evo_mammals_desc'); },
            reqs: { evo: 5, evo_mammals: 1 },
            grant: ['evo',6],
            condition(){ return global.tech['evo'] && global.tech.evo === 5; },
            cost: {
                DNA(){ return 245; }
            },
            effect: loc('evo_mammals_effect'),
            action(args){
                if (payCosts(this)){
                    global.tech['evo_humanoid'] = 1;
                    global.tech['evo_giant'] = 1;
                    global.tech['evo_small'] = 1;
                    global.tech['evo_animalism'] = 1;
                    global.tech['evo_demonic'] = 1;
                    global.tech['evo_angelic'] = 1;
                    global.evolution['final'] = 90;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 5 ? 1 : 0; }
        },
        humanoid: {
            id: 'evolution-humanoid',
            title(){ return loc('evo_humanoid_title'); },
            desc(){ return loc('evo_humanoid_desc'); },
            reqs: { evo: 6, evo_humanoid: 1 },
            grant: ['evo',7],
            condition(){ return genus_condition(6); },
            cost: {
                DNA(){ return 260; }
            },
            effect(){ return global.city.biome === 'hellscape' && global.race.universe !== 'evil' ? `<div>${loc('evo_humanoid_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_humanoid_effect'); },
            action(args){
                if (payCosts(this)){
                    global.tech.evo_humanoid = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 6 ? 1 : 0; },
            emblem(){ return format_emblem('genus_humanoid'); }
        },
        gigantism: {
            id: 'evolution-gigantism',
            title(){ return loc('evo_gigantism_title'); },
            desc(){ return loc('evo_gigantism_desc'); },
            reqs: { evo: 6, evo_giant: 1 },
            grant: ['evo',7],
            condition(){ return genus_condition(6); },
            cost: {
                DNA(){ return 260; }
            },
            effect(){ return global.city.biome === 'hellscape' && global.race.universe !== 'evil' ? `<div>${loc('evo_gigantism_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_gigantism_effect'); },
            action(args){
                if (payCosts(this)){
                    global.tech.evo_giant = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 6 ? 1 : 0; },
            emblem(){ return format_emblem('genus_giant'); }
        },
        dwarfism: {
            id: 'evolution-dwarfism',
            title(){ return loc('evo_dwarfism_title'); },
            desc(){ return loc('evo_dwarfism_desc'); },
            reqs: { evo: 6, evo_small: 1 },
            grant: ['evo',7],
            condition(){ return genus_condition(6); },
            cost: {
                DNA(){ return 260; }
            },
            effect(){ return global.city.biome === 'hellscape' && global.race.universe !== 'evil' ? `<div>${loc('evo_dwarfism_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_dwarfism_effect'); },
            action(args){
                if (payCosts(this)){
                    global.tech.evo_small = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 6 ? 1 : 0; },
            emblem(){ return format_emblem('genus_small'); }
        },
        animalism: {
            id: 'evolution-animalism',
            title(){ return loc('evo_animalism_title'); },
            desc(){ return loc('evo_animalism_desc'); },
            reqs: { evo: 6, evo_animalism: 1 },
            grant: ['evo',7],
            condition(){ return genus_condition(6) && global.tech['evo_animalism'] && global.tech.evo_animalism === 1; },
            cost: {
                DNA(){ return 250; }
            },
            effect(){ return global.city.biome === 'hellscape' && global.race.universe !== 'evil' ? `<div>${loc('evo_animalism_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_animalism_effect'); },
            action(args){
                if (payCosts(this)){
                    global.tech.evo_animalism = 2;
                    global.evolution['final'] = 95;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 6 && global.tech.evo_animalism === 1 ? 1 : 0; }
        },
        carnivore: {
            id: 'evolution-carnivore',
            title(){ return loc('evo_carnivore_title'); },
            desc(){ return loc('evo_carnivore_desc'); },
            reqs: { evo_animalism: 2 },
            grant: ['evo_animalism',3],
            condition(){ return genus_condition(7) && global.tech['evo_animalism'] && global.tech.evo_animalism === 2; },
            cost: {
                DNA(){ return 255; }
            },
            effect(){ return global.city.biome === 'hellscape' && global.race.universe !== 'evil' ? `<div>${loc('evo_carnivore_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_carnivore_effect'); },
            action(args){
                if (payCosts(this)){
                    global.tech['evo'] = 7;
                    global.tech['evo_carnivore'] = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 7 && global.tech.evo_animalism === 2 ? 1 : 0; },
            emblem(){ return format_emblem('genus_carnivore'); }
        },
        herbivore: {
            id: 'evolution-herbivore',
            title(){ return loc('evo_herbivore_title'); },
            desc(){ return loc('evo_herbivore_desc'); },
            reqs: { evo_animalism: 2 },
            grant: ['evo_animalism',3],
            condition(){ return genus_condition(7) && global.tech['evo_animalism'] && global.tech.evo_animalism === 2; },
            cost: {
                DNA(){ return 255; }
            },
            effect(){ return global.city.biome === 'hellscape' && global.race.universe !== 'evil' ? `<div>${loc('evo_herbivore_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_herbivore_effect'); },
            action(args){
                if (payCosts(this)){
                    global.tech['evo'] = 7;
                    global.tech['evo_herbivore'] = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 7 && global.tech.evo_animalism === 2 ? 1 : 0; },
            emblem(){ return format_emblem('genus_herbivore'); }
        },
        omnivore: {
            id: 'evolution-omnivore',
            title(){ return loc('evo_omnivore_title'); },
            desc(){ return loc('evo_omnivore_desc'); },
            reqs: { evo_animalism: 2, locked: 1 },
            grant: ['evo_animalism',3],
            condition(){ return genus_condition(7) && global.tech['evo_animalism'] && global.tech.evo_animalism === 2; },
            cost: {
                DNA(){ return 255; }
            },
            wiki: false,
            effect(){ return global.city.biome === 'hellscape' && global.race.universe !== 'evil' ? `<div>${loc('evo_omnivore_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_omnivore_effect'); },
            action(args){
                if (payCosts(this)){
                    global.tech['evo_omnivore'] = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 7 && global.tech.evo_animalism === 2 ? 1 : 0; },
            emblem(){ return format_emblem('genus_omnivore'); }
        },
        celestial: {
            id: 'evolution-celestial',
            title(){ return loc('evo_celestial_title'); },
            desc(){ return loc('evo_celestial_desc'); },
            reqs: { evo: 6, evo_angelic: 1 },
            grant: ['evo',7],
            condition(){
                let allowed = global.city.biome === 'eden' || global.blood['unbound'] && global.blood.unbound >= 3 ? true : false;
                return allowed && genus_condition(6);
            },
            cost: {
                DNA(){ return 260; }
            },
            effect(){ return loc('evo_celestial_effect'); },
            action(args){
                if (payCosts(this)){
                    global.tech.evo_angelic = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 6 ? 1 : 0; },
            emblem(){ return format_emblem('genus_angelic'); }
        },
        demonic: {
            id: 'evolution-demonic',
            title(){ return loc('evo_demonic_title'); },
            desc(){ return loc('evo_demonic_desc'); },
            reqs: { evo: 6, evo_demonic: 1 },
            grant: ['evo',7],
            condition(){
                let allowed = global.city.biome === 'hellscape' || global.blood['unbound'] && global.blood.unbound >= 3 ? true : false;
                return allowed && genus_condition(6);
            },
            cost: {
                DNA(){ return 260; }
            },
            effect(){ return global.city.biome === 'hellscape' && global.race.universe === 'evil' ? `<div>${loc('evo_demonic_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_demonic_effect'); },
            action(args){
                if (payCosts(this)){
                    global.tech.evo_demonic = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 6 ? 1 : 0; },
            emblem(){ return format_emblem('genus_demonic'); }
        },
        eldritch: {
            id: 'evolution-eldritch',
            title(){ return loc('evo_eldritch_title'); },
            desc(){ return loc('evo_eldritch_desc'); },
            reqs: { evo: 5, evo_eldritch: 1 },
            grant: ['evo',7],
            condition(){
                let allowed = global.stats.achieve['nightmare'] && global.stats.achieve.nightmare['mg'] ? true : false;
                return allowed && genus_condition(5);
            },
            cost: {
                DNA(){ return 260; }
            },
            effect: loc('evo_eldritch_effect'),
            action(args){
                if (payCosts(this)){
                    global.tech.evo_eldritch = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 6 ? 1 : 0; },
            emblem(){ return format_emblem('genus_eldritch'); }
        },
        aquatic: {
            id: 'evolution-aquatic',
            title(){ return loc('evo_aquatic_title'); },
            desc(){ return loc('evo_aquatic_desc'); },
            reqs: { evo: 5, evo_aquatic: 1 },
            grant: ['evo',7],
            condition(){
                let allowed = ['oceanic','swamp'].includes(global.city.biome) || global.blood['unbound'] ? true : false;
                return allowed && genus_condition(5);
            },
            cost: {
                DNA(){ return 260; }
            },
            effect: loc('evo_aquatic_effect'),
            action(args){
                if (payCosts(this)){
                    global.tech.evo_aquatic = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 5 ? 1 : 0; },
            emblem(){ return format_emblem('genus_aquatic'); }
        },
        fey: {
            id: 'evolution-fey',
            title(){ return loc('evo_fey_title'); },
            desc(){ return loc('evo_fey_desc'); },
            reqs: { evo: 5, evo_fey: 1 },
            grant: ['evo',7],
            condition(){
                let allowed = ['forest','swamp','taiga'].includes(global.city.biome) || global.blood['unbound'] ? true : false;
                return allowed && genus_condition(5);
            },
            cost: {
                DNA(){ return 260; }
            },
            effect: loc('evo_fey_effect'),
            action(args){
                if (payCosts(this)){
                    global.tech.evo_fey = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 5 ? 1 : 0; },
            emblem(){ return format_emblem('genus_fey'); }
        },
        heat: {
            id: 'evolution-heat',
            title(){ return loc('evo_heat_title'); },
            desc(){ return loc('evo_heat_desc'); },
            reqs: { evo: 5, evo_heat: 1 },
            grant: ['evo',7],
            condition(){
                let allowed = ['volcanic','ashland'].includes(global.city.biome) || global.blood['unbound'] ? true : false;
                return allowed && genus_condition(5);
            },
            cost: {
                DNA(){ return 260; }
            },
            effect: loc('evo_heat_effect'),
            action(args){
                if (payCosts(this)){
                    global.tech.evo_heat = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 5 ? 1 : 0; },
            emblem(){ return format_emblem('genus_heat'); }
        },
        polar: {
            id: 'evolution-polar',
            title(){ return loc('evo_polar_title'); },
            desc(){ return loc('evo_polar_desc'); },
            reqs: { evo: 5, evo_polar: 1 },
            grant: ['evo',7],
            condition(){
                let allowed = ['tundra','taiga'].includes(global.city.biome) || global.blood['unbound'] ? true : false;
                return allowed && genus_condition(5);
            },
            cost: {
                DNA(){ return 260; }
            },
            effect: loc('evo_polar_effect'),
            action(args){
                if (payCosts(this)){
                    global.tech.evo_polar = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 5 ? 1 : 0; },
            emblem(){ return format_emblem('genus_polar'); }
        },
        sand: {
            id: 'evolution-sand',
            title(){ return loc('evo_sand_title'); },
            desc(){ return loc('evo_sand_desc'); },
            reqs: { evo: 5, evo_sand: 1 },
            grant: ['evo',7],
            condition(){
                let allowed = ['desert','ashland'].includes(global.city.biome) || global.blood['unbound'] ? true : false;
                return allowed && genus_condition(5);
            },
            cost: {
                DNA(){ return 260; }
            },
            effect: loc('evo_sand_effect'),
            action(args){
                if (payCosts(this)){
                    global.tech.evo_sand = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 5 ? 1 : 0; },
            emblem(){ return format_emblem('genus_sand'); }
        },
        primordial: {
            id: 'evolution-primordial',
            title(){ return loc('evo_primordial_title'); },
            desc(){ return loc('evo_primordial_desc'); },
            reqs: { evo: 5, evo_primordial: 1 },
            grant: ['evo',7],
            condition(){
                let allowed = global.stats.achieve['living_extinction'] && global.stats.achieve['living_extinction'].l ? true : false;
                return allowed && genus_condition(5);
            },
            cost: {
                DNA(){ return 260; }
            },
            effect: loc('evo_primordial_effect'),
            action(args){
                if (payCosts(this)){
                    global.tech.evo_primordial = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 6 ? 1 : 0; },
            emblem(){ return format_emblem('genus_primordial'); }
        },
        eggshell: {
            id: 'evolution-eggshell',
            title(){ return loc('evo_eggshell_title'); },
            desc(){ return loc('evo_eggshell_desc'); },
            reqs: { evo: 5, evo_eggshell: 1 },
            grant: ['evo',6],
            condition(){ return global.tech['evo'] && global.tech.evo === 5 && !global.evolution['gselect']; },
            cost: {
                DNA(){ return 245; }
            },
            effect(){ return global.city.biome === 'hellscape' && global.race.universe !== 'evil' ? `<div>${loc('evo_eggshell_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_eggshell_effect'); },
            action(args){
                if (payCosts(this)){
                    global.tech.evo_eggshell = 2;
                    global.evolution['final'] = 90;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 5 ? 1 : 0; }
        },
        endothermic: {
            id: 'evolution-endothermic',
            title(){ return global.evolution['gselect'] ? loc('genelab_genus_avian') : loc('evo_endothermic_title'); },
            desc(){ return loc('evo_endothermic_desc'); },
            reqs: { evo: 6, evo_eggshell: 2 },
            grant: ['evo',7],
            condition(){ return genus_condition(6); },
            cost: {
                DNA(){ return 260; }
            },
            effect: loc('evo_endothermic_effect'),
            action(args){
                if (payCosts(this)){
                    global.tech['evo_avian'] = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 6 ? 1 : 0; },
            emblem(){ return format_emblem('genus_avian'); }
        },
        ectothermic: {
            id: 'evolution-ectothermic',
            title(){ return global.evolution['gselect'] ? loc('genelab_genus_reptilian') : loc('evo_ectothermic_title'); },
            desc(){ return loc('evo_ectothermic_desc'); },
            reqs: { evo: 6, evo_eggshell: 2 },
            grant: ['evo',7],
            condition(){ return genus_condition(6); },
            cost: {
                DNA(){ return 260; }
            },
            effect: loc('evo_ectothermic_effect'),
            action(args){
                if (payCosts(this)){
                    global.tech['evo_reptilian'] = 2;
                    global.evolution['final'] = 100;
                    return true;
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 6 ? 1 : 0; },
            emblem(){ return format_emblem('genus_reptilian'); }
        },
        sentience: {
            id: 'evolution-sentience',
            title(){ return loc('evo_sentience_title'); },
            desc(){ return loc('evo_sentience_desc'); },
            reqs: { evo: 7 },
            grant: ['evo',8],
            condition(){ return global.tech['evo'] && global.tech.evo === 7 && global.evolution['final'] === 100; },
            cost: {
                RNA(){ return 300; },
                DNA(){ return 300; }
            },
            effect(){ return global.evolution['exterminate'] ? loc('evo_sentience_ai_effect') : loc('evo_sentience_effect'); },
            action(args){
                if (payCosts(this)){
                    // Trigger Next Phase of game
                    let allowed = [];

                    let type = 'humanoid';
                    for (let genus in genus_def){
                        if (global.tech[`evo_${genus}`] && global.tech[`evo_${genus}`] >= 2){
                            type = genus;
                            break;
                        }
                    }

                    if (global.race['junker'] || global.race['sludge'] || global.race['ultra_sludge']){
                        let race = global.race['sludge'] ? 'sludge' : (global.race['ultra_sludge'] ? 'ultra_sludge' : 'junker');
                        global.race['jtype'] = type;
                        allowed.push(race);
                    }
                    else {
                        for (let idx in raceList){
                            let id = raceList[idx];
                            if (races[id].type === type){
                                allowed.push(id);
                            }
                        }
                    }

                    global.race.species = allowed[Math.floor(seededRandom(0,allowed.length))];
                    if (global.stats.achieve[`extinct_${global.race.species}`] && global.stats.achieve[`extinct_${global.race.species}`].l >= 1){
                        global.race.species = allowed[Math.floor(seededRandom(0,allowed.length))];
                    }

                    sentience();
                }
                return false;
            },
            emblem(){
                for (let idx in raceList){
                    let id = raceList[idx];
                    if (global.tech[`evo_${races[id].type}`] && global.tech[`evo_${races[id].type}`] >= 2){
                        return format_emblem(`genus_${races[id].type}`);
                    }
                }
                return '';
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 7 ? 1 : 0; },
        },
    },
    city: {
        gift: {
            id: 'city-gift',
            title(){ return loc('city_gift'); },
            desc(){ return loc('city_gift_desc'); },
            wiki: false,
            category: 'outskirts',
            reqs: { primitive: 1 },
            queue_complete(){ return 0; },
            not_tech: ['santa'],
            not_trait: ['cataclysm','lone_survivor'],
            class: ['hgift'],
            condition(){
                const date = new Date();
                if (date.getMonth() !== 11 || (date.getMonth() === 11 && (date.getDate() <= 16 || date.getDate() >= 25))){
                    let active_gift = false;
                    if (global['special'] && global.special['gift']){
                        Object.keys(global.special.gift).forEach(function(g){
                            if (global.special.gift[g]){
                                active_gift = true;
                            }
                        });
                    }
                    return active_gift;
                }
                return false;
            },
            count(){
                let gift_count = 0;
                if (global['special'] && global.special['gift']){
                    Object.keys(global.special.gift).forEach(function(g){
                        if (global.special.gift[g]){
                            gift_count++;
                        }
                    });
                }
                return gift_count;
            },
            action(args){
                if (!global.settings.pause){
                    const date = new Date();

                    let active_gift = false;
                    if (global['special'] && global.special['gift']){
                        Object.keys(global.special.gift).forEach(function(g){
                            if (global.special.gift[g]){
                                active_gift = g;
                            }
                        });
                    }
                    
                    if (date.getMonth() !== 11 || (date.getMonth() === 11 && (date.getDate() <= 16 || date.getDate() >= 25))){
                        if (active_gift === `g2019`){
                            if (global['special'] && global.special['gift']){
                                delete global.special.gift[active_gift];
                                if (global.race.universe === 'antimatter'){
                                    global.prestige.AntiPlasmid.count += 100;
                                    global.stats.antiplasmid += 100;
                                    messageQueue(loc('city_gift_msg',[100,loc('arpa_genepool_effect_antiplasmid')]),'info',false,['events']);
                                }
                                else {
                                    global.prestige.Plasmid.count += 100;
                                    global.stats.plasmid += 100;
                                    messageQueue(loc('city_gift_msg',[100,loc('arpa_genepool_effect_plasmid')]),'info',false,['events']);
                                }
                                drawCity();
                            }
                        }
                        else {
                            if (global['special'] && global.special['gift']){
                                delete global.special.gift[active_gift];
                                
                                let resets = global.stats.hasOwnProperty('reset') ? global.stats.reset : 0;
                                let mad = global.stats.hasOwnProperty('mad') ? global.stats.mad : 0;
                                let bioseed = global.stats.hasOwnProperty('bioseed') ? global.stats.bioseed : 0;
                                let cataclysm = global.stats.hasOwnProperty('cataclysm') ? global.stats.cataclysm : 0;
        
                                let plasmid = 100 + resets + mad;
                                let phage = bioseed + cataclysm;
                                let gift = [];

                                if (global.stats.died + global.stats.tdied > 0){
                                    let dead = global.stats.died + global.stats.tdied;
                                    global.resource.Coal.amount += dead;
                                    gift.push(`${dead.toLocaleString()} ${loc(`resource_Coal_name`)}`);
                                }

                                if (global.race.universe === 'antimatter'){
                                    global.prestige.AntiPlasmid.count += plasmid;
                                    global.stats.antiplasmid += plasmid;
                                    gift.push(`${plasmid.toLocaleString()} ${loc(`resource_AntiPlasmid_plural_name`)}`);
                                }
                                else {
                                    global.prestige.Plasmid.count += plasmid;
                                    global.stats.plasmid += plasmid;
                                    gift.push(`${plasmid.toLocaleString()} ${loc(`resource_Plasmid_plural_name`)}`);
                                }
                                if (phage > 0){
                                    global.prestige.Phage.count += phage;
                                    global.stats.phage += phage;
                                    gift.push(`${phage.toLocaleString()} ${loc(`resource_Phage_name`)}`);
                                }
        
                                if (global.stats.hasOwnProperty('achieve')){
                                    let universe = global.stats.achieve['whitehole'] ? global.stats.achieve['whitehole'].l : 0;
                                    universe += global.stats.achieve['heavy'] ? global.stats.achieve['heavy'].l : 0;
                                    universe += global.stats.achieve['canceled'] ? global.stats.achieve['canceled'].l : 0;
                                    universe += global.stats.achieve['eviltwin'] ? global.stats.achieve['eviltwin'].l : 0;
                                    universe += global.stats.achieve['microbang'] ? global.stats.achieve['microbang'].l : 0;
                                    universe += global.stats.achieve['pw_apocalypse'] ? global.stats.achieve['pw_apocalypse'].l : 0;
        
                                    let ascended = global.stats.achieve['ascended'] ? global.stats.achieve['ascended'].l : 0;
                                    let descend = global.stats.achieve['corrupted'] ? global.stats.achieve['corrupted'].l : 0;
                                    let ai = global.stats.achieve['obsolete'] ? global.stats.achieve['obsolete'].l : 0;
        
                                    if (universe > 30){ universe = 30; }
                                    if (ascended > 5){ ascended = 5; }
                                    if (descend > 5){ descend = 5; }
                                    
                                    if (universe > 0){
                                        let dark = +(universe / 7.5).toFixed(2);
                                        global.prestige.Dark.count += dark;
                                        global.stats.dark += dark;
                                        gift.push(`${dark} ${loc(`resource_Dark_name`)}`);
                                    }
                                    if (ascended > 0){
                                        global.prestige.Harmony.count += ascended;
                                        global.stats.harmony += ascended;
                                        gift.push(`${ascended} ${loc(`resource_Harmony_name`)}`);
                                    }
                                    if (descend > 0){
                                        let blood = descend * 5;
                                        let art = descend;
                                        global.prestige.Blood_Stone.count += blood;
                                        global.stats.blood += blood;
                                        global.prestige.Artifact.count += art;
                                        global.stats.artifact += art;
                                        gift.push(`${blood} ${loc(`resource_Blood_Stone_name`)}`);
                                        gift.push(`${art} ${loc(`resource_Artifact_name`)}`);
                                    }
                                    if (active_gift !== `g2020` && ai > 0){
                                        global.prestige.AICore.count += ai;
                                        global.stats.cores += ai;
                                        gift.push(`${ai} ${loc(`resource_AICore_name`)}`);
                                    }
                                }

                                messageQueue(loc('city_gift2_msg',[gift.join(", ")]),'info',false,['events']);
                                drawCity();
                            }
                        }
                    }
                }
                return false;
            },
            touchlabel: loc(`open`)
        },
        food: buildTemplate('food'),
        lumber: {
            id: 'city-lumber',
            title(){
                let hallowed = getHalloween();
                if (hallowed.active){
                    return global.tech['conjuring'] && global.tech['conjuring'] >= 2 ? loc('city_dig_conjour') : loc('city_dig');
                }
                else {
                    return global.tech['conjuring'] && global.tech['conjuring'] >= 2 ? loc('city_lumber_conjure') : loc('city_lumber');
                }
            },
            desc(){
                let gain = this.val(false);
                let hallowed = getHalloween();
                if (hallowed.active){
                    return global.tech['conjuring'] && global.tech['conjuring'] >= 2 ? loc('city_dig_conjour_desc',[gain]) : loc('city_dig_desc',[gain]);
                }
                else {
                    return global.tech['conjuring'] && global.tech['conjuring'] >= 2 ? loc('city_lumber_conjure_desc',[gain]) : loc('city_lumber_desc',[gain]);
                }
            },
            category: 'outskirts',
            reqs: {},
            not_trait: ['evil','cataclysm'],
            queue_complete(){ return 0; },
            cost: {
                Mana(){ return global.tech['conjuring'] && global.tech['conjuring'] >= 2 ? 1 : 0; },
            },
            action(args){
                if (!global.settings.pause){
                    if (global['resource']['Lumber'].amount < global['resource']['Lumber'].max){
                        modRes('Lumber',this.val(true),true);
                    }
                    global.stats.clumber++;
                    global.stats.tlumber++;
                }
                return false;
            },
            val(spend){
                let gain = global.race['strong'] ? traits.strong.vars()[0] : 1;
                if (global.genes['enhance']){
                    gain *= 2;
                }
                if (global.tech['conjuring'] && global.tech['conjuring'] >= 2 && global.resource.Mana.amount >= 1){
                    gain *= 10;
                    if (global['resource']['Lumber'].amount < global['resource']['Lumber'].max && spend){
                        modRes('Mana',-1,true);
                    }
                }
                return +(gain).toFixed(1);
            },
            touchlabel: loc(`harvest`)
        },
        stone: buildTemplate('stone'),
        chrysotile: buildTemplate('chrysotile'),
        slaughter: {
            id: 'city-slaughter',
            title(){ return loc('city_evil'); },
            desc(){
                if (global.race['soul_eater']){
                    return global.tech['primitive'] ? (global.resource.hasOwnProperty('furs') && global.resource.Furs.display ? loc('city_evil_desc3') : loc('city_evil_desc2')) : loc('city_evil_desc1');
                }
                else {
                    return global.resource.hasOwnProperty('furs') && global.resource.Furs.display ? loc('city_evil_desc4') : loc('city_evil_desc1');
                }
            },
            category: 'outskirts',
            reqs: {},
            trait: ['evil'],
            not_trait: ['kindling_kindred','smoldering','cataclysm'],
            queue_complete(){ return 0; },
            action(args){
                if (!global.settings.pause){
                    let gain = global.race['strong'] ? traits.strong.vars()[0] : 1;
                    if (global.genes['enhance']){
                        gain *= 2;
                    }
                    if (!global.race['smoldering']){
                        if (global['resource']['Lumber'].amount < global['resource']['Lumber'].max){
                            modRes('Lumber',gain,true);
                        }
                        global.stats.clumber++;
                        global.stats.tlumber++;
                    }
                    if (global.race['soul_eater']){
                        if (global.tech['primitive'] && global['resource']['Food'].amount < global['resource']['Food'].max){
                            modRes('Food',gain,true);
                        }
                        global.stats.cfood++;
                        global.stats.tfood++;
                    }
                    if (global.resource.Furs.display && global['resource']['Furs'].amount < global['resource']['Furs'].max){
                        modRes('Furs',gain,true);
                    }
                }
                return false;
            },
            touchlabel: loc(`kill`)
        },
        horseshoe: buildTemplate(`horseshoe`,'city'),
        bonfire: buildTemplate(`bonfire`,'city'),
        firework: buildTemplate(`firework`,'city'),
        slave_market: buildTemplate(`slave_market`, 'city'),
        s_alter: buildTemplate(`s_alter`,'city'),
        basic_housing: {
            id: 'city-basic_housing',
            title(){
                return housingLabel('small');
            },
            desc(){
                return this.citizens() === 1 ? loc('city_basic_housing_desc') : loc('city_basic_housing_desc_plural',[this.citizens()]);
            },
            type: 'housing',
            category: 'residential',
            reqs: { housing: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){
                    r.offset = r.offset || 0;
                    if ((global.city['basic_housing'] ? global.city['basic_housing'].count : 0) + r.offset >= 5){
                        return costMultiplier('basic_housing', r.offset, 20, 1.17);
                    }
                    else {
                        return 0;
                    }
                },
                Lumber(r={}){ return global.race['kindling_kindred'] || global.race['smoldering'] ? 0 : costMultiplier('basic_housing', r.offset, 10, 1.23); },
                Stone(r={}){ return global.race['kindling_kindred'] ? costMultiplier('basic_housing', r.offset, 10, 1.23) : 0; },
                Chrysotile(r={}){ return global.race['smoldering'] ? costMultiplier('basic_housing', r.offset, 10, 1.23) : 0; },
                Horseshoe(){ return global.race['hooved'] ? 1 : 0; }
            },
            effect(){
                let pop = this.citizens();
                return global.race['sappy'] ? `<div>${loc('plus_max_resource',[pop,loc('citizen')])}</div><div>${loc('city_grove_effect',[hugeEffect(2.5)])}</div>` : loc('plus_max_resource',[pop,loc('citizen')]);
            },
            action(args){
                if (payCosts(this)){
                    global['resource'][global.race.species].display = true;
                    global['resource'][global.race.species].max += this.citizens();
                    incrementStruct(this);
                    global.settings.showCivic = true;
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['basic_housing','city']
                };
            },
            citizens(){
                let pop = 1;
                if (global.race['high_pop']){
                    pop *= traits.high_pop.vars()[0];
                }
                return pop;
            }
        },
        cottage: {
            id: 'city-cottage',
            title(){
                return housingLabel('medium');
            },
            desc(){
                return loc('city_cottage_desc',[this.citizens()]);
            },
            type: 'housing',
            category: 'residential',
            reqs: { housing: 2 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('cottage', r.offset, 900, 1.15); },
                Plywood(r={}){ return costMultiplier('cottage', r.offset, 25, 1.25); },
                Brick(r={}){ return costMultiplier('cottage', r.offset, 20, 1.25); },
                Wrought_Iron(r={}){ return costMultiplier('cottage', r.offset, 15, 1.25); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('cottage', r.offset, 5, 1.25) : 0; },
                Horseshoe(){ return global.race['hooved'] ? 2 : 0; }
            },
            effect(){
                let pop = this.citizens();
                let safe = spatialReasoning(this.storage.res('Money') * this.storage.multiplier());
                if (global.tech['home_safe']){
                    return `<div>${loc('plus_max_citizens',[pop])}</div><div>${loc('plus_max_resource',[`\$${safe.toLocaleString()}`,loc('resource_Money_name')])}</div>`;
                }
                else {
                    return loc('plus_max_citizens',[pop]);
                }
            },
            storage: {
                res(res){
                    let list = {
                        'Money': (global.tech['home_safe'] ? (global.tech['home_safe'] >= 2 ? (global.tech['home_safe'] >= 3 ? 5000 : 2000) : 1000) : 0)
                    };
                    return list[res] || list;
                },
                multiplier(wiki){
                    return 1;
                }
            },
            action(args){
                if (payCosts(this)){
                    global['resource'][global.race.species].max += this.citizens();
                    incrementStruct('cottage','city');
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['cottage','city']
                };
            },
            citizens(){
                let pop = 2;
                if (global.race['high_pop']){
                    pop *= traits.high_pop.vars()[0];
                }
                return pop;
            }
        },
        apartment: {
            id: 'city-apartment',
            title(){
                return housingLabel('large');
            },
            desc(){
                return `<div>${loc('city_apartment_desc',[this.citizens()])}</div><div class="has-text-special">${loc('requires_power')}</div>`
            },
            type: 'housing',
            category: 'residential',
            reqs: { housing: 3 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('apartment', r.offset, 1750, 1.26) - 500; },
                Crystal(r={}){ return global.race.universe === 'magic' ? costMultiplier('apartment', r.offset, 25, 1.22) : 0; },
                Furs(r={}){ return costMultiplier('apartment', r.offset, 725, 1.32) - 500; },
                Copper(r={}){ return costMultiplier('apartment', r.offset, 650, 1.32) - 500; },
                Cement(r={}){ return costMultiplier('apartment', r.offset, 700, 1.32) - 500; },
                Steel(r={}){ return costMultiplier('apartment', r.offset, 800, 1.32) - 500; },
                Horseshoe(){ return global.race['hooved'] ? 5 : 0; }
            },
            effect(){
                let pop = this.citizens();
                if (global.tech['home_safe']){
                    let safe = spatialReasoning(this.storage.res('Money') * this.storage.multiplier());
                    return `<div>${loc('plus_max_citizens',[pop])}. <span class="has-text-caution">${loc('minus_power',[this.powered()])}</span></div><div>${loc('plus_max_resource',[`\$${safe.toLocaleString()}`,loc('resource_Money_name')])}</div>`;
                }
                else {
                    return `${loc('plus_max_citizens',[pop])}. <span class="has-text-caution">${loc('minus_power',[this.powered()])}</span>`;
                }
            },
            storage: {
                res(res){
                    let list = {
                        'Money': (global.tech['home_safe'] ? (global.tech['home_safe'] >= 2 ? (global.tech['home_safe'] >= 3 ? 10000 : 5000) : 2000) : 0)
                    };
                    if (govActive('extravagant',2)){
                        list.Money *= 2;
                    }
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return 1;
                }
            },
            powered(){
                let extraVal = govActive('extravagant',1);
                return powerCostMod(extraVal ? extraVal : 1);
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('apartment','city');
                    if (powerOnNewStruct(this)){
                        global['resource'][global.race.species].max += this.citizens();
                    }
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['apartment','city']
                };
            },
            citizens(){
                let extraVal = govActive('extravagant',2);
                let pop = extraVal ? 5 + extraVal : 5;
                if (global.race['high_pop']){
                    pop *= traits.high_pop.vars()[0];
                }
                return pop;
            }
        },
        lodge: {
            id: 'city-lodge',
            title(){ return loc('city_lodge'); },
            desc(){ return global.race['detritivore'] ? loc('city_lodge_desc_alt') : loc('city_lodge_desc'); },
            type: 'housing',
            category: 'residential',
            reqs: { housing: 1, currency: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            condition(){
                return ((global.race['soul_eater'] || global.race['detritivore'] || global.race['artifical'] || global.race['unfathomable'] || global.race['forager']) && global.tech['s_lodge']) || (global.tech['hunting'] && global.tech['hunting'] >= 2) ? true : false;
            },
            cost: {
                Money(r={}){ return costMultiplier('lodge', r.offset, 50, 1.32); },
                Lumber(r={}){ return costMultiplier('lodge', r.offset, 20, 1.36); },
                Stone(r={}){ return costMultiplier('lodge', r.offset, 10, 1.36); },
                Horseshoe(){ return global.race['hooved'] ? 1 : 0; }
            },
            effect(){
                let pop = this.citizens();
                return global.race['carnivore'] && !global.race['artifical'] ? `<div>${loc('plus_max_resource',[pop,loc('citizen')])}</div><div>${loc('city_lodge_effect',[hugeEffect(5),global.resource.Food.name])}</div>` : loc('plus_max_resource',[pop,loc('citizen')]);
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('lodge','city');
                    global['resource'][global.race.species].display = true;
                    global['resource'][global.race.species].max += 1;
                    global.settings.showCivic = true;
                    return true;
                }
                return false;
            },
            citizens(){
                let pop = 1;
                if (global.race['high_pop']){
                    pop *= traits.high_pop.vars()[0];
                }
                return pop;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['lodge','city']
                };
            }
        },
        smokehouse: {
            id: 'city-smokehouse',
            title(){ return global.race['hrt'] && ['wolven','vulpine'].includes(global.race['hrt']) ? loc('city_smokehouse_easter') : loc('city_smokehouse'); },
            desc(){ return loc('city_smokehouse_desc'); },
            type: 'storage',
            category: 'trade',
            reqs: { hunting: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('smokehouse', r.offset, 85, 1.32); },
                Lumber(r={}){ return costMultiplier('smokehouse', r.offset, 65, 1.36) },
                Stone(r={}){ return costMultiplier('smokehouse', r.offset, 50, 1.36); }
            },
            effect(){
                let food = spatialReasoning(this.storage.res('Food') * this.storage.multiplier());
                let reduce = (1 - (0.9 ** hugeAdjust(1))) * 100;
                return `<div>${loc('plus_max_resource',[food, global.resource.Food.name])}</div><div>${loc('city_smokehouse_effect',[+(reduce).toFixed(1)])}</div>`;
            },
            storage: {
                res(res){
                    let list = {
                        'Food': 100
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return BHStorageMulti(1);
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('smokehouse','city');
                    global['resource']['Food'].max += spatialReasoning(this.storage.res('Food') * this.storage.multiplier());
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['smokehouse','city']
                };
            }
        },
        soul_well: {
            id: 'city-soul_well',
            title(){ return loc('city_soul_well'); },
            desc(){ return loc('city_soul_well_desc'); },
            type: 'farming',
            category: 'trade',
            reqs: { soul_eater: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){
                    r.offset = r.offset || 0;
                    if ((global.city['soul_well'] ? global.city['soul_well'].count : 0) + r.offset >= 3){
                        return costMultiplier('soul_well', r.offset, 50, 1.32);
                    }
                    else {
                        return 0;
                    }
                },
                Lumber(r={}){ return costMultiplier('soul_well', r.offset, 20, 1.36); },
                Stone(r={}){ return costMultiplier('soul_well', r.offset, 10, 1.36); }
            },
            effect(){
                let souls = spatialReasoning(this.storage.res('Food') * this.storage.multiplier());
                let production = global.race['ghostly'] ? (2 + traits.ghostly.vars()[1]) : 2;
                return `<div>${loc('city_soul_well_effect',[hugeEffect(production)])}</div><div>${loc('plus_max_resource',[souls, loc('resource_Souls_name')])}</div>`;
            },
            storage: {
                res(res){
                    let list = {
                        'Food': 500
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return BHStorageMulti(1);
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('soul_well','city');
                    global['resource']['Food'].max += spatialReasoning(this.storage.res('Food') * this.storage.multiplier());
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['soul_well','city']
                };
            }
        },
        slave_pen: {
            id: 'city-slave_pen',
            title(){ return loc('city_slave_housing',[global.resource.Slave.name]); },
            desc(){ return loc('city_slave_housing',[global.resource.Slave.name]); },
            type: 'housing',
            category: 'commercial',
            reqs: { slaves: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('slave_pen', r.offset, 250, 1.32); },
                Lumber(r={}){ return costMultiplier('slave_pen', r.offset, 100, 1.36); },
                Stone(r={}){ return costMultiplier('slave_pen', r.offset, 75, 1.36); },
                Copper(r={}){ return costMultiplier('slave_pen', r.offset, 10, 1.36); },
                Nanite(r={}){ return global.race['deconstructor'] ? costMultiplier('slave_pen', r.offset, 4, 1.36) : 0; },
            },
            effect(){
                return `<div>${loc('plus_max_resource',[hugeEffect(4),global.resource.Slave.name])}</div>`;
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('slave_pen','city');
                    global.resource.Slave.display = true;
                    global.resource.Slave.max = Math.floor(hugeEffect(global.city.slave_pen.count * 4));
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['slave_pen','city']
                };
            }
        },
        transmitter: {
            id: 'city-transmitter',
            title(){ return loc('city_transmitter'); },
            desc(){ return `<div>${loc('city_transmitter_desc')}</div><div class="has-text-special">${loc('requires_power')}</div>`; },
            type: 'farming',
            category: 'residential',
            reqs: { high_tech: 4 },
            trait: ['artifical'],
            cost: {
                Money(r={}){ if (global.city['transmitter'] && global.city['transmitter'].count >= 3){ return costMultiplier('transmitter', r.offset, 50, 1.32);} else { return 0; } },
                Copper(r={}){ return costMultiplier('transmitter', r.offset, 20, 1.36); },
                Steel(r={}){ return costMultiplier('transmitter', r.offset, 10, 1.36); },
            },
            effect(){
                let signal = +(production('transmitter')).toFixed(2);
                let sig_cap = spatialReasoning(this.storage.res('Food') * this.storage.multiplier());
                return `<div>${loc('gain',[signal, global.resource.Food.name])}</div><div>${loc('city_transmitter_effect',[sig_cap])}</div><div class="has-text-caution">${loc('minus_power',[this.powered()])}</div>`;
            },
            storage: {
                res(res){
                    let list = {
                        'Food': 100
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return 1;
                }
            },
            powered(){ return powerCostMod(0.5); },
            powerBalancer(){
                return [{ r: 'Food', k: 'lpmod' }];
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('transmitter','city');
                    powerOnNewStruct(this);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['transmitter','city']
                };
            }
        },
        captive_housing: buildTemplate(`captive_housing`,'city'),
        farm: {
            id: 'city-farm',
            title(){ return structName('farm'); },
            desc(){ return loc('city_farm_desc'); },
            type: 'farming',
            category: 'residential',
            reqs: { agriculture: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){
                    r.offset = r.offset || 0;
                    if ((global.city['farm'] ? global.city['farm'].count : 0) + r.offset >= 3){
                        return costMultiplier('farm', r.offset, 50, 1.32);
                    }
                    else {
                        return 0;
                    }
                },
                Lumber(r={}){ return costMultiplier('farm', r.offset, 20, 1.36); },
                Stone(r={}){ return costMultiplier('farm', r.offset, 10, 1.36); },
                Horseshoe(r={}){ return global.race['hooved'] && ((global.city['farm'] ? global.city['farm'].count : 0) + (r.offset || 0)) >= 2 ? 1 : 0; }
            },
            effect(){
                let pop = this.citizens();
                return global.tech['farm'] ? `<div>${loc('city_farm_effect')}</div><div>${loc('plus_max_resource',[pop,loc('citizen')])}</div>` : loc('city_farm_effect');
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('farm','city');
                    if(global.race['fasting']){
                        global.civic.farmer.display = false;
                        global.civic.farmer.assigned = 0;
                    }
                    else{
                        global.civic.farmer.display = true;
                    }
                    if (global.tech['farm']){
                        global['resource'][global.race.species].display = true;
                        global['resource'][global.race.species].max += this.citizens();
                        global.settings.showCivic = true;
                    }
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['farm','city']
                };
            },
            citizens(){
                let pop = 1;
                if (global.race['high_pop']){
                    pop *= traits.high_pop.vars()[0];
                }
                return pop;
            },
            flair(){ return global.tech.agriculture >= 7 ? loc('city_farm_flair2') : loc('city_farm_flair1'); }
        },
        compost: {
            id: 'city-compost',
            title(){ return loc('city_compost_heap'); },
            desc(){ return loc('city_compost_heap_desc'); },
            type: 'farming',
            category: 'residential',
            reqs: { compost: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){
                    r.offset = r.offset || 0;
                    if ((global.city['compost'] ? global.city['compost'].count : 0) + r.offset >= 3){
                        return costMultiplier('compost', r.offset, 50, 1.32);
                    }
                    else {
                        return 0;
                    }
                },
                Lumber(r={}){ return costMultiplier('compost', r.offset, 12, 1.36); },
                Stone(r={}){ return costMultiplier('compost', r.offset, 12, 1.36); }
            },
            effect(){
                let generated = 1.2 + ((global.tech['compost'] ? global.tech['compost'] : 0) * 0.8);
                generated *= global.city.biome === 'grassland' ? biomes.grassland.vars()[0] : 1;
                generated *= global.city.biome === 'savanna' ? biomes.savanna.vars()[0] : 1;
                generated *= global.city.biome === 'ashland' ? biomes.ashland.vars()[0] : 1;
                generated *= global.city.biome === 'volcanic' ? biomes.volcanic.vars()[0] : 1;
                generated *= global.city.biome === 'hellscape' ? biomes.hellscape.vars()[0] : 1;
                generated *= global.city.ptrait.includes('trashed') ? planetTraits.trashed.vars()[0] : 1;
                generated = +(generated).toFixed(2);
                let store = spatialReasoning(this.storage.res('Food') * this.storage.multiplier());
                let wood = global.race['kindling_kindred'] || global.race['smoldering'] ? `` : `<div class="has-text-caution">${loc('city_compost_heap_effect2',[hugeEffect(0.5),global.resource.Lumber.name])}</div>`;
                return `<div>${loc('city_compost_heap_effect',[generated,global.resource.Food.name])}</div><div>${loc('city_compost_heap_effect3',[store,global.resource.Food.name])}</div>${wood}`;
            },
            switchable(){ return true; },
            storage: {
                res(res){
                    let list = {
                        'Food': 200
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return BHStorageMulti(1);
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('compost','city');
                    global.city.compost.on++;
                    global['resource']['Food'].max += spatialReasoning(this.storage.res('Food') * this.storage.multiplier());
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['compost','city']
                };
            }
        },
        mill: {
            id: 'city-mill',
            title(){
                return global.tech['agriculture'] >= 5 ? structName('windmill') : loc('city_mill_title1');
            },
            desc(){
                let bonus = hugeEffect(global.tech['agriculture'] >= 5 ? 5 : 3);
                if (global.tech['agriculture'] >= 6){
                    let power = this.powered() * -1;
                    return loc('city_mill_desc2',[bonus,power]);
                }
                else {
                    return loc('city_mill_desc1',[bonus]);
                }
            },
            type: 'power',
            category: 'utility',
            reqs: { agriculture: 4 },
            not_tech: ['wind_plant'],
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('mill', r.offset, 1000, 1.31); },
                Lumber(r={}){ return costMultiplier('mill', r.offset, 600, 1.33); },
                Iron(r={}){ return costMultiplier('mill', r.offset, 150, 1.33); },
                Cement(r={}){ return costMultiplier('mill', r.offset, 125, 1.33); },
            },
            powered(){ return powerModifier(global.race['environmentalist'] ? -(traits.environmentalist.vars()[1]) : -1); },
            power_reqs: { agriculture: 6 },
            effect(){
                if (global.tech['agriculture'] >= 6){
                    return `<span class="has-text-success">${loc('city_on')}</span> ${loc('city_mill_effect1')} <span class="has-text-danger">${loc('city_off')}</span> ${loc('city_mill_effect2')}`;
                }
                else {
                    return false;
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('mill','city');
                    // Prevent alwaysPower from enabling mills that were built before researching Wind Turbines
                    if (checkPowerRequirements(this)){
                        powerOnNewStruct(this);
                    }
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['mill','city']
                };
            },
        },
        windmill: {
            id: 'city-windmill',
            title(){
                return global.race['unfathomable'] ? loc('tech_watermill') : structName('windmill');
            },
            desc(){
                return global.race['unfathomable'] ? loc('tech_watermill') : structName('windmill');
            },
            type: 'power',
            wiki: false,
            category: 'utility',
            reqs: { wind_plant: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            powered(){ return powerModifier(global.race['environmentalist'] ? -(traits.environmentalist.vars()[1]) : -1); },
            power_reqs: { false: 1 },
            cost: {
                Money(r={}){ return costMultiplier('windmill', r.offset, 1000, 1.31); },
                Lumber(r={}){ return costMultiplier('windmill', r.offset, 600, 1.33); },
                Iron(r={}){ return costMultiplier('windmill', r.offset, 150, 1.33); },
                Cement(r={}){ return costMultiplier('windmill', r.offset, 125, 1.33); },
            },
            effect(){
                let power = this.powered() * -1;
                return `<div>${loc('space_dwarf_reactor_effect1',[power])}</div>`;
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('windmill','city');
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['windmill','city']
                };
            },
        },
        silo: {
            id: 'city-silo',
            title(){ return loc('city_silo'); },
            desc(){ return loc('city_food_storage'); },
            type: 'storage',
            category: 'trade',
            reqs: { agriculture: 3 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('silo', r.offset, 85, 1.32); },
                Lumber(r={}){ return costMultiplier('silo', r.offset, 65, 1.36) },
                Stone(r={}){ return costMultiplier('silo', r.offset, 50, 1.36); },
                Iron(r={}){ return ((global.city.silo ? global.city.silo.count : 0) + (r.offset || 0)) >= 4 && global.city.ptrait.includes('unstable') ? costMultiplier('silo', r.offset, 10, 1.36) : 0; }
            },
            effect(){
                let food = spatialReasoning(this.storage.res('Food') * this.storage.multiplier());
                return loc('plus_max_resource',[food, global.resource.Food.name]);
            },
            storage: {
                res(res){
                    let list = {
                        'Food': 500
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return BHStorageMulti(1);
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('silo','city');
                    global['resource']['Food'].max += spatialReasoning(this.storage.res('Food') * this.storage.multiplier());
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['silo','city']
                };
            },
        },
        assembly: buildTemplate(`assembly`,'city'),
        garrison: {
            id: 'city-garrison',
            title(){ return global.race['flier'] ? loc('city_garrison_flier') : loc('city_garrison'); },
            desc(){ return loc('city_garrison_desc'); },
            type: 'military',
            category: 'military',
            reqs: { military: 1, housing: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('garrison', r.offset, 240, 1.5); },
                Stone(r={}){ return costMultiplier('garrison', r.offset, 260, 1.46); },
                Iron(r={}){ return ((global.city['garrison'] ? global.city.garrison.count : 0) + (r.offset || 0)) >= 4 && global.city.ptrait.includes('unstable') ? costMultiplier('garrison', r.offset, 50, 1.4) : 0; },
                Horseshoe(){ return global.race['hooved'] ? (global.race['chameleon'] ? 1 : 2) : 0; }
            },
            effect(){
                let bunks = this.soldiers();
                let desc = `<div>${loc('plus_max_resource',[bunks,loc('civics_garrison_soldiers')])}</div>`;
                if (global.race.universe === 'evil'){
                    desc += `<div>${loc('plus_max_resource',[hugeEffect(0.5, 2),global.resource.Authority.name])}</div>`;
                }
                return desc;
            },
            switchable(){ return true; },
            action(args){
                if (payCosts(this)){
                    global.settings['showMil'] = true;
                    if (!global.settings.msgFilters.combat.unlocked){
                        global.settings.msgFilters.combat.unlocked = true;
                        global.settings.msgFilters.combat.vis = true;
                    }
                    if (!global.civic.garrison.display){
                        global.civic.garrison.display = true;
                        vBind({el: `#garrison`},'update');
                        vBind({el: `#c_garrison`},'update');
                    }
                    global.civic['garrison'].max += Math.round(this.soldiers());
                    incrementStruct('garrison','city');
                    global.city['garrison'].on++;
                    global.resource.Furs.display = true;
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['garrison','city']
                };
            },
            soldiers(){
                let soldiers = global.tech['military'] >= 5 ? 3 : 2;
                if (global.race['chameleon']){
                    soldiers--;
                }
                if (global.race['grenadier']){
                    soldiers--;
                }
                if (soldiers <= 0){ return 1; }
                soldiers *= geneBonus('quartermaster');
                soldiers = hugeAdjust(soldiers);
                return +(jobScale(soldiers)).toFixed(3);
            }
        },
        hospital: {
            id: 'city-hospital',
            title(){ return structName('hospital'); },
            desc(){ return loc('city_hospital_desc'); },
            type: 'military',
            category: 'military',
            reqs: { medic: 1 },
            not_trait: ['cataclysm','artifical'],
            cost: {
                Money(r={}){ return costMultiplier('hospital', r.offset, 22000, 1.32); },
                Furs(r={}){ return costMultiplier('hospital', r.offset, 4000, 1.32); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('hospital', r.offset, 500, 1.32) : 0; },
                Aluminium(r={}){ return costMultiplier('hospital', r.offset, 10000, 1.32); },
            },
            effect(){
                let clinic = global.tech['reproduction'] && global.tech.reproduction >= 2 ? `<div>${loc('city_hospital_effect2')}</div>` : ``;
                let healing = (global.tech['medic'] ?? 1) * 5;
                let desc = `<div>${loc('city_hospital_effect',[hugeEffect(healing)])}</div>${clinic}`;
                if (!global.race['artifical'] && global.race.hasOwnProperty('vax')){
                    desc = desc + `<div>${loc('tau_home_disease_lab_vax',[+global.race.vax.toFixed(2)])}</div>`;
                }
                return desc;
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('hospital','city');
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['hospital','city']
                };
            },
        },
        boot_camp: {
            id: 'city-boot_camp',
            title(){ return global.race['artifical'] ? loc('city_boot_camp_art') : loc('city_boot_camp'); },
            desc(){ return global.race['artifical'] ? loc('city_boot_camp_art_desc',[races[global.race.species].name]) : loc('city_boot_camp_desc'); },
            type: 'military',
            category: 'military',
            reqs: { boot_camp: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('boot_camp', r.offset, 50000, 1.32); },
                Lumber(r={}){ return costMultiplier('boot_camp', r.offset, 21500, 1.32); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('boot_camp', r.offset, 300, 1.32) : 0; },
                Aluminium(r={}){ return costMultiplier('boot_camp', r.offset, 12000, 1.32); },
                Brick(r={}){ return costMultiplier('boot_camp', r.offset, 1400, 1.32); },
            },
            effect(){
                let rate = global.tech['boot_camp'] >= 2 ? 8 : 5;
                if (global.blood['lust']){
                    rate += global.blood.lust * 0.2;
                }
                let milVal = govActive('militant',0);
                if (milVal){
                    rate *= 1 + (milVal / 100);
                }
                let effect = global.tech['spy'] && global.tech['spy'] >= 3 ? `<div>${loc('city_boot_camp_effect',[hugeEffect(rate, 2)])}</div><div>${loc('city_boot_camp_effect2',[hugeEffect(10)])}</div>` : `<div>${loc('city_boot_camp_effect',[rate])}</div>`;
                effect += `<div>${loc('city_boot_camp_effect3',[hugeEffect(2)])}</div>`;
                if (global.race['artifical'] && !global.race['orbit_decayed']){
                    let repair = (global.tech['medic'] ?? 1) * 5;
                    effect += `<div>${loc('city_boot_camp_art_effect',[hugeEffect(repair)])}</div>`;
                }
                if (global.race['artifical'] && global.race.hasOwnProperty('vax')){
                    effect += `<div>${loc('tau_home_disease_lab_vax',[+global.race.vax.toFixed(2)])}</div>`;
                }
                return effect;
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('boot_camp','city');
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['boot_camp','city']
                };
            },
        },
        detector: detectorTemplate('city'),
        shed: {
            id: 'city-shed',
            title(){
                return global.tech['storage'] >= 3 ? (global.tech['storage'] >= 4 ? loc('city_shed_title3') : loc('city_shed_title2')) : loc('city_shed_title1');
            },
            desc(){
                let storage = global.tech['storage'] >= 3 ? (global.tech['storage'] >= 4 ? loc('city_shed_desc_size3') : loc('city_shed_desc_size2')) : loc('city_shed_desc_size1');
                return loc('city_shed_desc',[storage]);
            },
            type: 'storage',
            category: 'trade',
            reqs: { storage: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('shed', r.offset, 75, 1.22); },
                Lumber(r={}){
                    if (global.tech['storage'] && global.tech['storage'] < 4){
                        return costMultiplier('shed', r.offset, 55, 1.32);
                    }
                    else {
                        return 0;
                    }
                },
                Stone(r={}){
                    if (global.tech['storage'] && global.tech['storage'] < 3){
                        return costMultiplier('shed', r.offset, 45, 1.32);
                    }
                    else {
                        return 0;
                    }
                },
                Iron(r={}){
                    if (global.tech['storage'] && global.tech['storage'] >= 4){
                        return costMultiplier('shed', r.offset, 22, 1.32);
                    }
                    else {
                        return 0;
                    }
                },
                Cement(r={}){
                    if (global.tech['storage'] && global.tech['storage'] >= 3){
                        return costMultiplier('shed', r.offset, 18, 1.32);
                    }
                    else {
                        return 0;
                    }
                }
            },
            supply(){ return 'spc_home'; },
            storage: {
                res(res){
                    let list = {
                        'Lumber': 300,
                        'Stone': 300,
                        'Chrysotile': 300,
                        'Crystal': 8,
                        'Furs': 125,
                        'Copper': 90,
                        'Iron': 125,
                        'Aluminium': 90,
                        'Cement': 100,
                        'Coal': 75,
                        'Steel': 40,
                        'Titanium': 20,
                        'Graphene': 15,
                        'Stanene': 25,
                        'Food': 50
                    };
                    // A single resource is priced whether or not it is unlocked yet; the gravity well estimate asks for Steel before there is any.
                    if (res){
                        return list[res] || 0;
                    }
                    if (!(global.tech['storage'] >= 3 && global.resource.Steel.display)){
                        delete list['Steel'];
                    }
                    if (!(global.tech['storage'] >= 4 && global.resource.Titanium.display)){
                        delete list['Titanium'];
                    }
                    if (!(global.tech['shelving'] && global.tech.shelving >= 3 && global.resource.Graphene.display)){
                        delete list['Graphene'];
                    }
                    if (!(global.tech['shelving'] && global.tech.shelving >= 3 && global.resource.Stanene.display)){
                        delete list['Stanene'];
                    }
                    if (!global.race['unfathomable']){
                        delete list['Food'];
                    }
                    return list;
                },
                multiplier(wiki){
                    return storageMultipler(1, wiki);
                },
                label(){
                    return global.tech['storage'] <= 2 ? loc('city_shed_title1') : (global.tech['storage'] >= 4 ? loc('city_shed_title3') : loc('city_shed_title2'));
                }
            },
            effect(wiki){
                let storage = '<div class="aTable">';
                let multiplier = this.storage.multiplier(wiki);
                let list = this.storage.res();
                for (const res of Object.keys(list)){
                    if (global.resource[res].display){
                        let val = sizeApproximation(spatialReasoning(list[res] * multiplier),1);
                        storage = storage + `<span>${loc('plus_max_resource',[val,global.resource[res].name])}</span>`;
                    }
                };
                storage = storage + '</div>';
                return storage;
            },
            wide: true,
            action(args){
                if (payCosts(this)){
                    incrementStruct('shed','city');
                    let multiplier = this.storage.multiplier();
                    let list = this.storage.res();
                    for (const res of Object.keys(list)){
                        if (global.resource[res].display){
                            global.resource[res].max += spatialReasoning(list[res] * multiplier);
                        }
                    };
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['shed','city']
                };
            },
        },
        storage_yard: {
            id: 'city-storage_yard',
            title(){ return structName('storage_yard'); },
            desc(){ return loc('city_storage_yard_desc'); },
            type: 'storage',
            category: 'trade',
            reqs: { container: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('storage_yard', r.offset, 10, bananaPerk(1.36)); },
                Brick(r={}){ return costMultiplier('storage_yard', r.offset, 3, bananaPerk(1.35)); },
                Wrought_Iron(r={}){ return costMultiplier('storage_yard', r.offset, 5, bananaPerk(1.35)); }
            },
            effect(){
                let cap = global.tech.container >= 3 ? 20 : 10;
                if (global.stats.achieve['pathfinder'] && global.stats.achieve.pathfinder.l >= 1){
                    cap += 10;
                }
                if (global.tech['world_control']){
                    cap += 10;
                }
                if (global.tech['particles'] && global.tech['particles'] >= 2){
                    cap *= 2;
                }
                if (global.tech['trade'] && global.tech['trade'] >= 3){
                    return `<div>${loc('plus_max_resource',[cap,global.resource.Crates.name])}</div><div>${loc('city_trade_effect',[1])}</div>`;
                }
                else {
                    return loc('plus_max_resource',[cap,global.resource.Crates.name]);
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('storage_yard','city');
                    let cap = global.tech.container >= 3 ? 20 : 10;
                    if (global.stats.achieve['pathfinder'] && global.stats.achieve.pathfinder.l >= 1){
                        cap += 10;
                    }
                    if (global.tech['world_control']){
                        cap += 10;
                    }
                    if (global.tech['particles'] && global.tech['particles'] >= 2){
                        cap *= 2;
                    }
                    global.resource.Crates.max += cap;
                    // A freight yard is always required, so this is the only struct that can unlock crates
                    // Any scenario where a freight yard is unnecessary will begin with crates unlocked
                    if (!global.resource.Crates.display){
                        unlockCrates();
                    }
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['storage_yard','city']
                };
            },
        },
        warehouse: {
            id: 'city-warehouse',
            title(){ return loc('city_warehouse'); },
            desc(){ return loc('city_warehouse_desc'); },
            type: 'storage',
            category: 'trade',
            reqs: { steel_container: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('warehouse', r.offset, 400, bananaPerk(1.26)); },
                Cement(r={}){ return costMultiplier('warehouse', r.offset, 75, bananaPerk(1.26)); },
                Sheet_Metal(r={}){ return costMultiplier('warehouse', r.offset, 25, bananaPerk(1.25)); }
            },
            effect(){
                let cap = global.tech.steel_container >= 2 ? 20 : 10;
                if (global.stats.achieve['pathfinder'] && global.stats.achieve.pathfinder.l >= 2){
                    cap += 10;
                }
                if (global.tech['world_control']){
                    cap += 10;
                }
                if (global.tech['particles'] && global.tech['particles'] >= 2){
                    cap *= 2;
                }
                return loc('plus_max_resource',[cap,global.resource.Containers.name]);
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('warehouse','city');
                    let cap = global.tech['steel_container'] >= 2 ? 20 : 10;
                    if (global.stats.achieve['pathfinder'] && global.stats.achieve.pathfinder.l >= 2){
                        cap += 10;
                    }
                    if (global.tech['world_control']){
                        cap += 10;
                    }
                    if (global.tech['particles'] && global.tech['particles'] >= 2){
                        cap *= 2;
                    }
                    global.resource.Containers.max += cap;
                    if (!global.resource.Containers.display){
                        unlockContainers();
                    }
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['warehouse','city']
                };
            },
        },
        bank: {
            id: 'city-bank',
            title(){ return loc('city_bank'); },
            desc(){
                let planet = races[global.race.species].home;
                return loc('city_bank_desc',[planet]);
            },
            type: 'finance',
            category: 'commercial',
            reqs: { banking: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('bank', r.offset, traitCostMod('untrustworthy',250), 1.35); },
                Lumber(r={}){ return costMultiplier('bank', r.offset, traitCostMod('untrustworthy',75), 1.32); },
                Stone(r={}){ return costMultiplier('bank', r.offset, traitCostMod('untrustworthy',100), 1.35); },
                Iron(r={}){ return ((global.city['bank'] ? global.city.bank.count : 0) + (r.offset || 0)) >= 2 && global.city.ptrait.includes('unstable') ? costMultiplier('bank', r.offset, traitCostMod('untrustworthy',30), 1.3) : 0; }
            },
            effect(){
                let vault = spatialReasoning(this.storage.res('Money') * this.storage.multiplier());
                vault = vault.toLocaleString();

                if (global.tech['banking'] >= 2){
                    return `<div>${loc('plus_max_resource',[`\$${vault}`,loc('resource_Money_name')])}</div><div>${loc('plus_max_resource',[jobScale(1),loc('banker_name')])}</div>`;
                }
                else {
                    return loc('plus_max_resource',[`\$${vault}`,loc('resource_Money_name')]);
                }
            },
            storage: {
                res(res){
                    let list = {
                        'Money': bank_vault()
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return 1;
                }
            },
            action(args){
                if (payCosts(this)){
                    global['resource']['Money'].max += spatialReasoning(this.storage.res('Money') * this.storage.multiplier());
                    incrementStruct('bank','city');
                    global.civic.banker.max = jobScale(global.city.bank.count);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['bank','city']
                };
            }
        },
        pylon: {
            id: 'city-pylon',
            title(){ return loc('city_pylon'); },
            desc(){ return loc('city_pylon'); },
            type: 'religion',
            category: 'industrial',
            reqs: { magic: 2 },
            not_trait: ['cataclysm','orbit_decayed'],
            cost: {
                Money(r={}){
                    r.offset = r.offset || 0;
                    if ((global.city['pylon'] ? global.city['pylon'].count : 0) + r.offset >= 2){
                        return costMultiplier('pylon', r.offset, 10, 1.48);
                    }
                    else {
                        return 0;
                    }
                },
                Stone(r={}){ return costMultiplier('pylon', r.offset, 12, 1.42); },
                Crystal(r={}){ return costMultiplier('pylon', r.offset, 8, 1.42) - 3; }
            },
            effect(){
                let max = spatialReasoning(this.storage.res('Mana') * this.storage.multiplier());
                let mana = 0.01 * darkEffect('magic');
                return `<div>${loc('gain',[hugeEffect(mana, 3),global.resource.Mana.name])}</div><div>${loc('plus_max_resource',[max,global.resource.Mana.name])}</div>`;
            },
            special(){ return global.tech['magic'] && global.tech.magic >= 3 ? true : false; },
            storage: {
                res(res){
                    let list = {
                        'Mana': 5
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return 1;
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('pylon','city');
                    global.resource.Mana.max += this.storage.res('Mana') * this.storage.multiplier();
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['pylon','city']
                };
            }
        },
        conceal_ward: {
            id: 'city-conceal_ward',
            title(){ return loc('city_conceal_ward'); },
            desc(){ return loc('city_conceal_ward'); },
            type: 'religion',
            category: 'industrial',
            reqs: { roguemagic: 3 },
            not_trait: ['cataclysm','orbit_decayed'],
            cost: {
                Money(r={}){return costMultiplier('conceal_ward', r.offset, 500, 1.25);  },
                Mana(r={}){ return costMultiplier('conceal_ward', r.offset, conceal_adjust(42), 1.25); },
                Crystal(r={}){ return costMultiplier('conceal_ward', r.offset, 5, 1.25); }
            },
            effect(){
                let ward = global.tech['roguemagic'] && global.tech.roguemagic >= 8 ? 1.25 : 1;
                return `<div>${loc('city_conceal_ward_effect',[hugeEffect(ward, 2)])}</div>`;
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('conceal_ward','city');
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['conceal_ward','city']
                };
            }
        },
        graveyard: {
            id: 'city-graveyard',
            title(){ return loc('city_graveyard'); },
            desc(){ return loc('city_graveyard_desc'); },
            type: 'storage',
            category: 'industrial',
            reqs: { reclaimer: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){
                    r.offset = r.offset || 0;
                    if ((global.city['graveyard'] ? global.city['graveyard'].count : 0) + r.offset >= 5){
                        return costMultiplier('graveyard', r.offset, 5, 1.85);
                    }
                    else {
                        return 0;
                    }
                },
                Lumber(r={}){ return costMultiplier('graveyard', r.offset, 2, 1.95); },
                Stone(r={}){ return costMultiplier('graveyard', r.offset, 6, 1.9); }
            },
            effect(){
                let lum = spatialReasoning(this.storage.res('Lumber') * this.storage.multiplier());
                return `<div>${loc('city_graveyard_effect',[hugeEffect(8)])}</div><div>${loc('plus_max_resource',[lum,global.resource.Lumber.name])}</div>`;
            },
            storage: {
                res(res){
                    let list = {
                        'Lumber': 100
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return BHStorageMulti(1);
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('graveyard','city');
                    global['resource']['Lumber'].max += spatialReasoning(this.storage.res('Lumber') * this.storage.multiplier());
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['graveyard','city']
                };
            }
        },
        lumber_yard: {
            id: 'city-lumber_yard',
            title(){ return structName('lumberyard'); },
            desc(){ return structName('lumberyard'); },
            type: 'mining',
            category: 'industrial',
            reqs: { axe: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){
                    r.offset = r.offset || 0;
                    if ((global.city['lumber_yard'] ? global.city['lumber_yard'].count : 0) + r.offset >= 5){
                        return costMultiplier('lumber_yard', r.offset, 5, 1.85);
                    }
                    else {
                        return 0;
                    }
                },
                Lumber(r={}){ return costMultiplier('lumber_yard', r.offset, 6, 1.9); },
                Stone(r={}){ return costMultiplier('lumber_yard', r.offset, 2, 1.95); }
            },
            effect(){
                let lum = spatialReasoning(this.storage.res('Lumber') * this.storage.multiplier());
                return `<div>${loc('production',[hugeEffect(2),global.resource.Lumber.name])}</div><div>${loc('plus_max_resource',[lum,global.resource.Lumber.name])}</div>`;
            },
            storage: {
                res(res){
                    let list = {
                        'Lumber': 100
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return BHStorageMulti(1);
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('lumber_yard','city');
                    global.civic.lumberjack.display = true;
                    global['resource']['Lumber'].max += spatialReasoning(this.storage.res('Lumber') * this.storage.multiplier());
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['lumber_yard','city']
                };
            }
        },
        sawmill: {
            id: 'city-sawmill',
            title(){ return structName('sawmill'); },
            desc(){ return structName('sawmill'); },
            type: 'industry',
            category: 'industrial',
            reqs: { saw: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('sawmill', r.offset, 3000, 1.26); },
                Iron(r={}){ return costMultiplier('sawmill', r.offset, 400, 1.26); },
                Cement(r={}){ return costMultiplier('sawmill', r.offset, 420, 1.26); }
            },
            effect(){
                let impact = global.tech['saw'] >= 2 ? 8 : 5;
                let lum = spatialReasoning(this.storage.res('Lumber') * this.storage.multiplier());
                let desc = `<div>${loc('plus_max_resource',[lum,global.resource.Lumber.name])}</div><div>${loc('production',[hugeEffect(impact),global.resource.Lumber.name])}</div>`;
                if (global.tech['foundry'] && global.tech['foundry'] >= 4){
                    desc = desc + `<div>${loc('crafting',[hugeEffect(2),global.resource.Plywood.name])}</div>`;
                }
                if (global.city.powered){
                    desc = desc + `<div class="has-text-caution">${loc('city_sawmill_effect3',[hugeEffect(4),+(this.powered()).toFixed(2)])}</div>`;
                }
                return desc;
            },
            powered(){ return powerCostMod(1); },
            powerBalancer(){
                return global.city.sawmill.hasOwnProperty('psaw')
                    ? [{ r: 'Lumber', k: 'psaw' }]
                    : false;
            },
            storage: {
                res(res){
                    let list = {
                        'Lumber': 200
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return BHStorageMulti(1);
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('sawmill','city');
                    global['resource']['Lumber'].max += spatialReasoning(this.storage.res('Lumber') * this.storage.multiplier());;
                    powerOnNewStruct(this);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['sawmill','city']
                };
            }
        },
        rock_quarry: {
            id: 'city-rock_quarry',
            title(){ return global.race['flier'] ? loc('city_rock_quarry_alt') : loc('city_rock_quarry'); },
            desc(){ return global.race['flier'] ? loc('city_rock_quarry_desc_alt',[global.resource.Stone.name]) : loc('city_rock_quarry_desc'); },
            type: 'mining',
            category: 'industrial',
            reqs: { mining: 1 },
            not_trait: ['cataclysm','sappy'],
            cost: {
                Money(r={}){
                    r.offset = r.offset || 0;
                    if ((global.city['rock_quarry'] ? global.city['rock_quarry'].count : 0) + r.offset >= 2){
                        return costMultiplier('rock_quarry', r.offset, 20, 1.45);
                    }
                    else {
                        return 0;
                    }
                },
                Lumber(r={}){ return costMultiplier('rock_quarry', r.offset, 50, 1.36); },
                Stone(r={}){ return costMultiplier('rock_quarry', r.offset, 10, 1.36); }
            },
            effect(){
                let stone = spatialReasoning(this.storage.res('Stone') * this.storage.multiplier());
                let asbestos = global.race['smoldering'] ? `<div>${loc('plus_max_resource',[spatialReasoning(this.storage.res('Chrysotile') * this.storage.multiplier()),global.resource.Chrysotile.name])}</div>` : '';
                if (global.tech['mine_conveyor']){
                    return `<div>${loc('city_rock_quarry_effect1',[hugeEffect(2)])}</div><div>${loc('plus_max_resource',[stone,global.resource.Stone.name])}</div>${asbestos}<div class="has-text-caution">${loc('city_rock_quarry_effect2',[hugeEffect(4),this.powered()])}</div>`;
                }
                else {
                    return `<div>${loc('city_rock_quarry_effect1',[hugeEffect(2)])}</div><div>${loc('plus_max_resource',[stone,global.resource.Stone.name])}</div>${asbestos}`;
                }
            },
            special(){ return global.race['smoldering'] ? true : false; },
            powered(){ return powerCostMod(1); },
            powerBalancer(){
                if (global.city.rock_quarry.hasOwnProperty('cnvay')){
                    if (global.city.hasOwnProperty('metal_refinery') && global.city.rock_quarry.hasOwnProperty('almcvy')){
                        return [
                            { r: 'Stone', k: 'cnvay' },
                            { r: 'Aluminium', k: 'almcvy' },
                        ];
                    }
                    return [{ r: 'Stone', k: 'cnvay' }];
                }
                return false;
            },
            power_reqs: { mine_conveyor: 1 },
            storage: {
                res(res){
                    let list = {
                        'Stone': 100,
                        'Chrysotile': 100
                    };
                    if (!global.race['smoldering']){
                        delete list.Chrysotile;
                    }
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return BHStorageMulti(1);
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('rock_quarry','city');
                    global.civic.quarry_worker.display = true;
                    let stone = spatialReasoning(this.storage.res('Stone') * this.storage.multiplier());
                    global['resource']['Stone'].max += stone;
                    if (global.race['smoldering'] && global.resource.Chrysotile.display){
                        global['resource']['Chrysotile'].max += stone;
                        if (global.city.rock_quarry.count === 1){
                            global.settings.showCivic = true;
                            global.settings.showIndustry = true;
                            defineIndustry();
                        }
                    }
                    powerOnNewStruct(this);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: {
                        count: 0,
                        on: 0,
                        asbestos: 50
                    },
                    p: ['rock_quarry','city']
                };
            },
        },
        cement_plant: {
            id: 'city-cement_plant',
            title(){ return loc('city_cement_plant',[resName('Cement')]); },
            desc(){ return loc('city_cement_plant_desc',[resName('Cement')]); },
            type: 'industry',
            category: 'industrial',
            reqs: { cement: 1 },
            not_trait: ['cataclysm','lone_survivor','flier'],
            cost: {
                Money(r={}){ return costMultiplier('cement_plant', r.offset, 3000, 1.5); },
                Lumber(r={}){ return costMultiplier('cement_plant', r.offset, 1800, 1.36); },
                Stone(r={}){ return costMultiplier('cement_plant', r.offset, 2000, 1.32); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('cement_plant', r.offset, 275, 1.32) : 0; }
            },
            effect(){
                if (global.tech['cement'] >= 5){
                    let screws = global.tech['cement'] >= 6 ? 8 : 5;
                    return `<div>${loc('plus_max_resource',[jobScale(2),loc(`job_cement_worker`,[resName('Cement')])])}</div><div class="has-text-caution">${loc('city_cement_plant_effect2',[this.powered(),hugeEffect(screws),resName('Cement')])}</div>`;
                }
                else {
                    return loc('plus_max_resource',[jobScale(2),loc(`job_cement_worker`,[resName('Cement')])]);
                }
            },
            powered(){ return powerCostMod(2); },
            powerBalancer(){
                return global.city.cement_plant.hasOwnProperty('cnvay')
                    ? [{ r: 'Cement', k: 'cnvay' }]
                    : false;
            },
            power_reqs: { cement: 5 },
            action(args){
                if (payCosts(this)){
                    global.resource.Cement.display = true;
                    incrementStruct('cement_plant','city');
                    global.civic.cement_worker.display = true;
                    global.civic.cement_worker.max += jobScale(2);
                    powerOnNewStruct(this);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['cement_plant','city']
                };
            }
        },
        foundry: {
            id: 'city-foundry',
            title(){ return loc('city_foundry'); },
            desc(){ return loc('city_foundry_desc'); },
            type: 'industry',
            category: 'industrial',
            reqs: { foundry: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('foundry', r.offset, 750, 1.36); },
                Stone(r={}){ return costMultiplier('foundry', r.offset, 100, 1.36); },
                Copper(r={}){ return costMultiplier('foundry', r.offset, 250, 1.36); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('foundry', r.offset, 40, 1.36) : 0; },
            },
            effect(){
                let desc = `<div>${loc('city_foundry_effect1',[jobScale(1)])}</div>`;
                if (global.tech['foundry'] >= 2){
                    let skill = global.tech['foundry'] >= 5 ? (global.tech['foundry'] >= 8 ? 8 : 5) : 3;
                    desc = desc + `<div>${loc('city_crafted_mats',[hugeEffect(skill)])}</div>`;
                }
                if (global.tech['foundry'] >= 6){
                    desc = desc + `<div>${loc('city_foundry_effect2',[hugeEffect(2),global.resource.Brick.name])}</div>`;
                }
                return desc;
            },
            action(args){
                if (payCosts(this)){
                    if (!global.civic.craftsman.display){
                        if (global.race['no_craft']) {
                            messageQueue(loc('city_foundry_msg2'),'info',false,['progress']);
                        }
                        else {
                            messageQueue(loc('city_foundry_msg1'),'info',false,['progress']);
                        }
                    }
                    incrementStruct('foundry','city');
                    global.civic.craftsman.max += jobScale(1);
                    global.civic.craftsman.display = true;
                    if (!global.race['kindling_kindred'] && !global.race['smoldering']){
                        global.resource.Plywood.display = true;
                    }
                    global.resource.Brick.display = true;
                    if (global.resource.Iron.display){
                        global.resource.Wrought_Iron.display = true;
                    }
                    if (global.resource.Aluminium.display){
                        global.resource.Sheet_Metal.display = true;
                    }
                    loadFoundry();
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: {
                        count: 0,
                        crafting: 0,
                        Plywood: 0,
                        Brick: 0,
                        Bronze: 0,
                        Wrought_Iron: 0,
                        Sheet_Metal: 0,
                        Mythril: 0,
                        Aerogel: 0,
                        Nanoweave: 0,
                        Aerographene: 0,
                        Scarletite: 0,
                        Quantium: 0,
                        Super_Fuel: 0,
                        hold: {},
                        cap: 0,
                        rcap: {},
                    },
                    p: ['foundry','city']
                };
            }
        },
        factory: {
            id: 'city-factory',
            title(){ return structName('factory'); },
            desc(){ return `<div>${loc('city_factory_desc')}</div><div class="has-text-special">${loc('requires_power')}</div>`; },
            type: 'industry',
            category: 'industrial',
            reqs: { high_tech: 3 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('factory', r.offset, 25000, dirt_adjust(1.32)); },
                Cement(r={}){ return costMultiplier('factory', r.offset, 1000, dirt_adjust(1.32)); },
                Steel(r={}){ return costMultiplier('factory', r.offset, 7500, dirt_adjust(1.32)); },
                Titanium(r={}){ return costMultiplier('factory', r.offset, 2500, dirt_adjust(1.32)); }
            },
            effect(){
                let desc = `<div>${loc('city_factory_effect')}</div><div class="has-text-caution">${loc('minus_power',[this.powered()])}</div>`;
                if (global.tech['foundry'] >= 7){
                    desc = desc + `<div>${loc('city_crafted_mats',[hugeEffect(5)])}</div>`;
                }
                return desc;
            },
            powered(){ return powerCostMod(3); },
            special: true,
            action(args){
                if (payCosts(this)){
                    incrementStruct('factory','city');
                    if (global.city.factory.count === 1){
                        global.resource.Alloy.display = true;
                        if (global.tech['polymer']){
                            global.resource.Polymer.display = true;
                        }
                        global.settings.showIndustry = true;
                        defineIndustry();
                    }
                    if (powerOnNewStruct(this)){
                        factoryData.addFactoryLines(1);
                    }
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: {
                        count: 0,
                        on: 0,
                        Lux: 0,
                        Furs: 0,
                        Alloy: 0,
                        Polymer: 0,
                        Nano: 0,
                        Stanene: 0,
                        hold: {
                            Lux: 0,
                            Furs: 0,
                            Alloy: 0,
                            Polymer: 0,
                            Nano: 0,
                            Stanene: 0
                        },
                        cap: 0
                    },
                    p: ['factory','city']
                };
            },
        },
        nanite_factory: {
            ...buildTemplate(`nanite_factory`,'city'),
            storage: {
                res(res){
                    let list = {
                        'Nanite': 2500
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return 1;
                }
            },
        },
        smelter: {
            id: 'city-smelter',
            title(){ return loc('city_smelter'); },
            desc(){ return loc('city_smelter_desc'); },
            type: 'industry',
            category: 'industrial',
            reqs: { smelting: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('smelter', r.offset, 1000, dirt_adjust(1.32)); },
                Iron(r={}){ return costMultiplier('smelter', r.offset, 500, dirt_adjust(1.33)); }
            },
            effect(){
                var iron_yield = global.tech['smelting'] >= 3 ? (global.tech['smelting'] >= 7 ? 15 : 12) : 10;
                if (global.race['pyrophobia']){
                    iron_yield *= 0.9;
                }
                iron_yield = hugeEffect(iron_yield);
                if (global.tech['smelting'] >= 2 && !global.race['steelen']){
                    return loc('city_smelter_effect2',[iron_yield]);
                }
                else {
                    return loc('city_smelter_effect1',[iron_yield]);
                }
            },
            special: true,
            smelting(){
                return 1;
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('smelter','city');
                    let fuel = 'Wood';
                    if (global.race['artifical']){
                        fuel = 'Oil';
                    }
                    else if ((global.race['kindling_kindred'] || global.race['smoldering']) && !global.race['evil']) {
                        fuel = 'Coal';
                    }
                    addSmelter(this.smelting(), 'Iron', fuel);
                    if (global.city.smelter.count === 1){
                        global.settings.showIndustry = true;
                        defineIndustry();
                    }
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: {
                        count: 0,
                        cap: 0,
                        Wood: 0,
                        Coal: 0,
                        Oil: 0,
                        Star: 0,
                        StarCap: 0,
                        Inferno: 0,
                        Super: 0,
                        Iron: 0,
                        Steel: 0,
                        Iridium: 0
                    },
                    p: ['smelter','city']
                };
            },
            flair: `<div>${loc('city_smelter_flair1')}<div></div>${loc('city_smelter_flair2')}</div>`
        },
        metal_refinery: {
            id: 'city-metal_refinery',
            title(){ return loc('city_metal_refinery'); },
            desc(){ return loc('city_metal_refinery_desc'); },
            type: 'industry',
            category: 'industrial',
            reqs: { alumina: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('metal_refinery', r.offset, 2500, 1.35); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('metal_refinery', r.offset, 125, 1.35) : 0; },
                Steel(r={}){ return costMultiplier('metal_refinery', r.offset, 350, 1.35); }
            },
            powered(){ return powerCostMod(2); },
            powerBalancer(){
                return global.city.metal_refinery.hasOwnProperty('pwr')
                    ? [{ r: 'Aluminium', k: 'cnvay' }]
                    : false;
            },
            power_reqs: { alumina: 2 },
            effect(){
                let label = global.race['sappy'] && !global.race['iceage'] ? 'city_metal_refinery_effect_alt' : 'city_metal_refinery_effect';
                if (global.tech['alumina'] >= 2){
                    return `<span>${loc(label,[hugeEffect(6)])}</span> <span class="has-text-caution">${loc('city_metal_refinery_effect2',[hugeEffect(6),hugeEffect(12),this.powered()])}</span>`;
                }
                else {
                    return loc(label,[hugeEffect(6)]);
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('metal_refinery','city');
                    global.resource.Aluminium.display = true;
                    if (global.city['foundry'] && global.city.foundry.count > 0 && !global.resource.Sheet_Metal.display){
                        global.resource.Sheet_Metal.display = true;
                        loadFoundry();
                    }
                    powerOnNewStruct(this);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: {
                        count: 0,
                        on: 0,
                    },
                    p: ['metal_refinery','city']
                };
            },
        },
        mine: {
            id: 'city-mine',
            title(){ return structName('mine'); },
            desc(){ return loc('city_mine_desc'); },
            type: 'mining',
            category: 'industrial',
            reqs: { mining: 2 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('mine', r.offset, 60, dirt_adjust(1.6)); },
                Lumber(r={}){ return costMultiplier('mine', r.offset, 175, dirt_adjust(1.38)); }
            },
            effect(){
                if (global.tech['mine_conveyor']){
                    return `<div>${loc('plus_max_resource',[jobScale(1),loc(`job_miner`)])}</div><div class="has-text-caution">${loc('city_mine_effect2',[this.powered(),hugeEffect(5)])}</div>`;
                }
                else {
                    return loc('plus_max_resource',[jobScale(1),loc(`job_miner`)]);
                }
            },
            powered(){ return powerCostMod(1); },
            powerBalancer(){
                return global.city.mine.hasOwnProperty('cpow') && global.city.mine.hasOwnProperty('ipow')
                    ? [{ r: 'Copper', k: 'cpow' },{ r: 'Iron', k: 'ipow' }]
                    : false;
            },
            power_reqs: { mine_conveyor: 1 },
            action(args){
                if (payCosts(this)){
                    incrementStruct(this);
                    global.resource.Copper.display = true;
                    global.civic.miner.display = true;
                    global.civic.miner.max = jobScale(global.city.mine.count);
                    powerOnNewStruct(this);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['mine','city']
                };
            },
            flair(){
                return races[global.race.species].type === 'avian' ? loc(`city_mine_flair_avian`) : '';
            }
        },
        coal_mine: {
            id: 'city-coal_mine',
            title(){ return structName('coal_mine'); },
            desc(){ return loc('city_coal_mine_desc'); },
            type: 'mining',
            category: 'industrial',
            reqs: { mining: 4 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('coal_mine', r.offset, 480, dirt_adjust(1.4)); },
                Lumber(r={}){ return costMultiplier('coal_mine', r.offset, 250, dirt_adjust(1.36)); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('coal_mine', r.offset, 28, dirt_adjust(1.36)) : 0; },
                Wrought_Iron(r={}){ return costMultiplier('coal_mine', r.offset, 18, dirt_adjust(1.36)); }
            },
            effect(){
                if (global.tech['mine_conveyor']){
                    return `<div>${loc('plus_max_resource',[jobScale(1),loc(`job_coal_miner`)])}</div><div class="has-text-caution">${loc('city_coal_mine_effect2',[this.powered(),hugeEffect(5)])}</div>`;
                }
                else {
                    return loc('plus_max_resource',[jobScale(1),loc(`job_coal_miner`)]);
                }
            },
            powered(){ return powerCostMod(1); },
            powerBalancer(){
                return global.city.coal_mine.hasOwnProperty('cpow') && global.city.coal_mine.hasOwnProperty('upow') && global.resource.Uranium.display
                    ? [{ r: 'Coal', k: 'cpow' },{ r: 'Uranium', k: 'upow' }]
                    : (global.city.coal_mine.hasOwnProperty('cpow') ? [{ r: 'Coal', k: 'cpow' }] : false);
            },
            power_reqs: { mine_conveyor: 1 },
            action(args){
                if (payCosts(this)){
                    incrementStruct(this);
                    global.resource.Coal.display = true;
                    global.civic.coal_miner.display = true;
                    global.civic.coal_miner.max += jobScale(1);
                    powerOnNewStruct(this);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['coal_mine','city']
                };
            },
        },
        oil_well: {
            id: 'city-oil_well',
            title(){ return global.race['blubber'] ? loc('tech_oil_refinery') : loc('city_oil_well'); },
            desc(){ return global.race['blubber'] ? loc('city_oil_well_blubber') : loc('city_oil_well_desc'); },
            type: 'mining',
            category: 'industrial',
            reqs: { oil: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('oil_well', r.offset, 5000, dirt_adjust(1.5)); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('oil_well', r.offset, 450, dirt_adjust(1.5)) : 0; },
                Cement(r={}){ return costMultiplier('oil_well', r.offset, 5250, dirt_adjust(1.5)); },
                Steel(r={}){ return costMultiplier('oil_well', r.offset, 6000, dirt_adjust(1.5)); }
            },
            effect(){
                let oil = +(production('oil_well')).toFixed(2);
                let oc = spatialReasoning(this.storage.res('Oil') * this.storage.multiplier());
                let desc = `<div>${loc('city_oil_well_effect',[oil,oc])}</div>`;
                if (global.race['blubber'] && global.city.hasOwnProperty('oil_well')){
                    let maxDead = global.city.oil_well.count + (global.space['oil_extractor'] ? global.space.oil_extractor.count : 0);
                    desc += `<div>${loc('city_oil_well_bodies',[+(global.city.oil_well.dead).toFixed(1),50 * maxDead])}</div>`;
                    desc += `<div>${loc('city_oil_well_consume',[traits.blubber.vars()[0]])}</div>`;
                }
                return desc;
            },
            storage: {
                res(res){
                    let list = {
                        'Oil': 500
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return 1;
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('oil_well','city');
                    global['resource']['Oil'].max += spatialReasoning(this.storage.res('Oil') * this.storage.multiplier());
                    if (global.city.oil_well.count === 1) {
                        global.resource.Oil.display = true;
                        defineIndustry();
                    }
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, dead: 0 },
                    p: ['oil_well','city']
                };
            },
            flair: loc('city_oil_well_flair')
        },
        oil_depot: {
            id: 'city-oil_depot',
            title(){ return loc('city_oil_depot'); },
            desc(){ return loc('city_oil_depot_desc'); },
            type: 'storage',
            category: 'trade',
            reqs: { oil: 2 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('oil_depot', r.offset, 2500, dirt_adjust(1.46)); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('oil_depot', r.offset, 325, dirt_adjust(1.36)) : 0; },
                Cement(r={}){ return costMultiplier('oil_depot', r.offset, 3750, dirt_adjust(1.46)); },
                Sheet_Metal(r={}){ return costMultiplier('oil_depot', r.offset, 100, dirt_adjust(1.45)); }
            },
            effect() {
                let mult = this.storage.multiplier();
                let list = this.storage.res();
                let oil = spatialReasoning(list['Oil'] * mult);
                let effect = `<div>${loc('plus_max_resource',[oil,global.resource.Oil.name])}.</div>`;
                if (global.resource['Helium_3'].display){
                    let val = spatialReasoning(list['Helium_3'] * mult);
                    effect = effect + `<div>${loc('plus_max_resource',[val,global.resource.Helium_3.name])}.</div>`;
                }
                if (global.tech['uranium'] >= 2){
                    let val = spatialReasoning(list['Uranium'] * mult);
                    effect = effect + `<div>${loc('plus_max_resource',[val,global.resource.Uranium.name])}.</div>`;
                }
                return effect;
            },
            storage: {
                res(res){
                    let list = {
                        'Oil': 1000,
                        'Helium_3': 400,
                        'Uranium': 250
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return global.tech['world_control'] ? 1.5 : 1;
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('oil_depot','city');
                    global['resource']['Oil'].max += this.storage.res('Oil') * this.storage.multiplier();
                    if (global.resource['Helium_3'].display){
                        global['resource']['Helium_3'].max += this.storage.res('Helium_3') * this.storage.multiplier();
                    }
                    if (global.tech['uranium'] >= 2){
                        global['resource']['Uranium'].max += this.storage.res('Uranium') * this.storage.multiplier();
                    }
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['oil_depot','city']
                };
            },
        },
        trade: {
            id: 'city-trade',
            title(){ return loc('city_trade'); },
            desc(){ return loc('city_trade_desc'); },
            type: 'finance',
            category: 'trade',
            reqs: { trade: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('trade', r.offset, 500, 1.36); },
                Lumber(r={}){ return costMultiplier('trade', r.offset, 125, 1.36); },
                Stone(r={}){ return costMultiplier('trade', r.offset, 50, 1.36); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('trade', r.offset, 15, 1.36) : 0; },
                Furs(r={}){ return costMultiplier('trade', r.offset, 65, 1.36); }
            },
            effect(){
                return loc('city_trade_effect',[+(this.routes()).toFixed(1)]);
            },
            routes(){
                let routes = (global.tech['trade'] >= 2) ? 3 : 2;
                if (global.race['xenophobic'] || global.race['nomadic']){
                    routes--;
                }
                if (global.race['flier']){
                    routes += traits.flier.vars()[1];
                }
                return routes;
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('trade','city');
                    global.city.market.mtrade += this.routes();
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['trade','city']
                };
            }
        },
        wharf: {
            id: 'city-wharf',
            title(){ return loc('city_wharf'); },
            desc(){ return loc('city_wharf_desc'); },
            type: 'finance',
            category: 'trade',
            era: 'industrialized',
            reqs: { wharf: 1 },
            not_trait: ['thalassophobia','cataclysm','warlord'],
            cost: {
                Money(r={}){ return costMultiplier('wharf', r.offset, 62000, 1.32); },
                Lumber(r={}){ return costMultiplier('wharf', r.offset, 44000, 1.32); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('wharf', r.offset, 200, 1.32) : 0; },
                Cement(r={}){ return costMultiplier('wharf', r.offset, 3000, 1.32); },
                Oil(r={}){ return costMultiplier('wharf', r.offset, 750, 1.32); }
            },
            effect(){
                let containers = global.tech['world_control'] ? 15 : 10;
                if (global.tech['particles'] && global.tech['particles'] >= 2){
                    containers *= 2;
                }
                return `<div>${loc('city_trade_effect',[2])}</div><div>${loc('city_wharf_effect', [hugeEffect(1)])}</div><div>${loc('plus_max_crates',[containers])}</div><div>${loc('plus_max_containers',[containers])}</div>`;
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('wharf','city');
                    global.city.market.mtrade += hugeAdjust(2);
                    let vol = global.tech['world_control'] ? 15 : 10;
                    if (global.tech['particles'] && global.tech['particles'] >= 2){
                        vol *= 2;
                    }
                    global.resource.Crates.max += vol;
                    global.resource.Containers.max += vol;
                    if (!global.resource.Containers.display){
                        unlockContainers();
                    }
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['wharf','city']
                };
            }
        },
        tourist_center: {
            id: 'city-tourist_center',
            title(){ return loc('city_tourist_center'); },
            desc(){ return loc('city_tourist_center_desc'); },
            type: 'entertainment',
            category: 'commercial',
            reqs: { monument: 2 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('tourist_center', r.offset, 100000, 1.36); },
                Stone(r={}){ return costMultiplier('tourist_center', r.offset, 25000, 1.36); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('tourist_center', r.offset, 1000, 1.36) : 0; },
                Furs(r={}){ return costMultiplier('tourist_center', r.offset, 7500, 1.36); },
                Plywood(r={}){ return costMultiplier('tourist_center', r.offset, 5000, 1.36); },
            },
            effect(wiki){
                let xeno = global.tech['monument'] && global.tech.monument >= 3 && isStargateOn(wiki) ? 3 : 1;
                let modifier = xeno;
                if (global.civic.govern.type === 'corpocracy'){
                    modifier *= 1 + (govEffect.corpocracy()[2] / 100);
                }
                else if (global.civic.govern.type === 'socialist'){
                    modifier *= 1 - (govEffect.socialist()[3] / 100);
                }

                let amp = 1 * modifier;
                let cas = 5 * modifier;
                let mon = 2 * modifier;
                let trd = 3 * modifier;

                let desc = `<div class="has-text-caution">${loc('city_tourist_center_effect1',[hugeEffect(50, 2), global.resource.Food.name])}</div>`;
                desc += `<div>${loc('city_tourist_center_effect2',[hugeEffect(amp,2,2),actions.city.amphitheatre.title()])}</div>`;
                desc += `<div>${loc('city_tourist_center_effect2',[hugeEffect(cas,2,2),structName('casino')])}</div>`;
                desc += `<div>${loc('city_tourist_center_effect2',[hugeEffect(mon,2),loc(`arpa_project_monument_title`)])}</div>`;
                if (global.stats.achieve['banana'] && global.stats.achieve.banana.l >= 4){
                    desc += `<div>${loc(`city_tourist_center_effect2`,[hugeEffect(trd,2,2), loc('city_trade')])}</div>`;
                }
                let piousVal = govActive('pious',1);
                if (piousVal){
                    piousVal *= modifier;
                    desc += `<div>${loc(`city_tourist_center_effect2`,[hugeEffect(piousVal,2,2), structName('temple')])}</div>`;
                }

                return desc;
            },
            powered(){ return 0; },
            action(args){
                if (payCosts(this)){
                    incrementStruct('tourist_center','city');
                    global.city.tourist_center.on++;
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['tourist_center','city']
                };
            },
        },
        amphitheatre: {
            id: 'city-amphitheatre',
            title(){
                if (global.race.universe === 'evil'){
                    return loc('city_colosseum');
                }
                let athVal = govActive('athleticism',0);
                return athVal ? loc('city_stadium') : loc('city_amphitheatre');
            },
            desc(){
                if (global.race.universe === 'evil'){
                    return loc('city_colosseum');
                }
                let athVal = govActive('athleticism',0);
                return athVal ? loc('city_stadium') : loc('city_amphitheatre_desc');
            },
            type: 'entertainment',
            category: 'commercial',
            reqs: { theatre: 1 },
            not_trait: ['joyless','cataclysm'],
            cost: {
                Money(r={}){ return costMultiplier('amphitheatre', r.offset, 500, 1.55); },
                Lumber(r={}){ return costMultiplier('amphitheatre', r.offset, 50, 1.75); },
                Stone(r={}){ return costMultiplier('amphitheatre', r.offset, 200, 1.75); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('amphitheatre', r.offset, 18, 1.36) : 0; },
            },
            effect(){
                let athVal1 = govActive('athleticism',0);
                let athVal2 = govActive('athleticism',1);
                return`<div>${loc('plus_max_resource',[jobScale(athVal2 ? athVal2 : 1),loc(`job_entertainer`)])}</div><div>${loc('city_max_morale',[hugeEffect(athVal1 ? athVal1 : 1)])}</div>`;
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('amphitheatre','city');
                    let athVal2 = govActive('athleticism',1);
                    global.civic.entertainer.max += jobScale(athVal2 ? athVal2 : 1);
                    global.civic.entertainer.display = true;
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, evil: 0 },
                    p: ['amphitheatre','city']
                };
            },
            flair(){
                if (global.race.universe === 'evil'){
                    return loc('city_colosseum_flair');
                }
                let athVal = govActive('athleticism',0);
                return athVal ? loc('city_stadium_flair') : loc('city_amphitheatre_flair');
            },
        },
        casino: {
            id: 'city-casino',
            title(){ return structName('casino'); },
            desc(){ return structName('casino'); },
            type: 'gambling',
            category: 'commercial',
            reqs: { gambling: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('casino', r.offset, traitCostMod('untrustworthy',350000), 1.35); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('casino', r.offset, traitCostMod('untrustworthy',2000), 1.35) : 0; },
                Furs(r={}){ return costMultiplier('casino', r.offset, traitCostMod('untrustworthy',60000), 1.35); },
                Plywood(r={}){ return costMultiplier('casino', r.offset, traitCostMod('untrustworthy',10000), 1.35); },
                Brick(r={}){ return costMultiplier('casino', r.offset, traitCostMod('untrustworthy',6000), 1.35); }
            },
            effect(){
                let desc = casinoEffect();
                desc = desc + `<div class="has-text-caution">${loc('minus_power',[this.powered()])}</div>`;
                return desc;
            },
            powered(){ return powerCostMod(global.stats.achieve['dissipated'] && global.stats.achieve['dissipated'].l >= 2 ? 2 : 3); },
            storage: {
                res(res){
                    let list = {
                        'Money': casino_vault()
                    };
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return 1;
                },
                count(){
                    let casinos = global.city.casino?.count || 0;
                    casinos += global.space.spc_casino?.count || 0;
                    casinos += global.tauceti.tauceti_casino?.count || 0;
                    casinos += global.portal.hell_casino?.count || 0;
                    casinos += global.underground.under_casino?.count || 0;
                    return casinos;
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('casino','city');
                    if (global.tech['theatre'] && !global.race['joyless']){
                        global.civic.entertainer.max += jobScale(1);
                        global.civic.entertainer.display = true;
                    }
                    powerOnNewStruct(this);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['casino','city']
                };
            },
            flair: loc('city_casino_flair')
        },
        temple: {
            id: 'city-temple',
            title(){ return structName('temple'); },
            desc(){
                let entity = global.race.gods !== 'none' ? races[global.race.gods.toLowerCase()].entity : races[global.race.species].entity;
                return global.race.universe === 'evil' && global.civic.govern.type != 'theocracy' ? loc('city_temple_desc_evil',[entity]) : loc('city_temple_desc',[entity]);
            },
            type: 'religion',
            category: 'commercial',
            reqs: { theology: 2 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('temple', r.offset, 50, 1.36); },
                Lumber(r={}){ return costMultiplier('temple', r.offset, 25, 1.36); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('temple', r.offset, 6, 1.36) : 0; },
                Furs(r={}){ return costMultiplier('temple', r.offset, 15, 1.36); },
                Cement(r={}){ return costMultiplier('temple', r.offset, 10, 1.36); }
            },
            effect(){
                let desc = templeEffect();
                if (global.genes['ancients'] && global.genes['ancients'] >= 2){
                    desc = desc + `<div>${loc('plus_max_resource',[jobScale(1),global.civic?.priest?.name || loc(`job_priest`)])}</div>`;
                }
                if (global.race.universe === 'evil'){
                    desc += `<div>${loc('plus_max_resource',[hugeEffect(0.5, 2),global.resource.Authority.name])}</div>`;
                }
                return desc;
            },
            action(args){
                if (payCosts(this)){
                    if (global.genes['ancients'] && global.genes['ancients'] >= 2){
                        global.civic.priest.display = true;
                        global.civic.priest.max += jobScale(1);
                    }
                    incrementStruct('temple','city');
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['temple','city']
                };
            },
        },
        wonder_lighthouse: {
            id: 'city-wonder_lighthouse',
            title(){
                return loc('city_wonder_lighthouse',[races[global.race.species].home]);
            },
            desc(){
                return loc('city_wonder_lighthouse',[races[global.race.species].home]);
            },
            category: 'commercial',
            reqs: {},
            condition(){
                return global.race['wish'] && global.race['wishStats'] && global.city['wonder_lighthouse'] ? true : false;
            },
            trait: ['wish'],
            wiki: false,
            queue_complete(){ return false; },
            effect(){
                return loc(`city_wonder_effect`,[5]);
            },
            action(args){
                return false;
            }
        },
        wonder_pyramid: {
            id: 'city-wonder_pyramid',
            title(){
                return loc('city_wonder_pyramid',[races[global.race.species].name]);
            },
            desc(){
                return loc('city_wonder_pyramid',[races[global.race.species].name]);
            },
            category: 'commercial',
            reqs: {},
            condition(){
                return global.race['wish'] && global.race['wishStats'] && global.city['wonder_pyramid'] ? true : false;
            },
            trait: ['wish'],
            wiki: false,
            queue_complete(){ return false; },
            effect(){
                return loc(`city_wonder_effect`,[5]);
            },
            action(args){
                return false;
            }
        },
        shrine: buildTemplate(`shrine`,'city'),
        meditation: buildTemplate(`meditation`,'city'),
        banquet: buildTemplate(`banquet`, 'city'),
        university: {
            id: 'city-university',
            title(){ return loc('city_university'); },
            desc(){
                let planet = races[global.race.species].home;
                return loc('city_university_desc',[planet]);
            },
            type: 'science',
            category: 'science',
            reqs: { science: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('university', r.offset, 900, 1.5) - 500; },
                Lumber(r={}){ return costMultiplier('university', r.offset, 500, 1.36) - 200; },
                Stone(r={}){ return costMultiplier('university', r.offset, 750, 1.36) - 350; },
                Crystal(r={}){ return global.race.universe === 'magic' ? costMultiplier('university', r.offset, 5, 1.36) : 0; },
                Iron(r={}){ return ((global.city['university'] ? global.city.university.count : 0) + (r.offset || 0)) >= 3 && global.city.ptrait.includes('unstable') ? costMultiplier('university', r.offset, 25, 1.36) : 0; }
            },
            effect(wiki){
                let gain = +(this.knowVal(wiki)).toFixed(0);
                return `<div>${loc('city_university_effect',[jobScale(1)])}</div><div>${loc('city_max_knowledge',[gain.toLocaleString()])}</div>`;
            },
            knowVal(wiki){
                let multiplier = 1;
                let base = global.tech['science'] && global.tech['science'] >= 8 ? 700 : 500;
                if (global.city.ptrait.includes('permafrost')){
                    base += planetTraits.permafrost.vars()[1];
                }
                if (global.tech['science'] >= 4 && global.city.library){
                    multiplier += hugeAdjust(global.city.library.count) * 0.02;
                }
                if (global.space['observatory'] && global.space.observatory.count > 0){
                    multiplier += hugeAdjust(wiki ? global.space.observatory.on : support_on['observatory']) * 0.05;
                }
                if (global.portal['sensor_drone'] && global.tech['science'] >= 14){
                    multiplier += hugeAdjust(wiki ? global.portal.sensor_drone.on : p_on['sensor_drone']) * 0.02;
                }
                if (global.race['hard_of_hearing']){
                    multiplier *= 1 - (traits.hard_of_hearing.vars()[0] / 100);
                }
                if (global.race['curious']){
                    multiplier *= 1 + (traits.curious.vars()[0] / 100 * global.resource[global.race.species].amount);
                }
                let fathom = fathomCheck('cath');
                if (fathom > 0){
                    multiplier *= 1 + (traits.curious.vars(1.67)[0] * fathom);
                }
                let sg_on = isStargateOn(wiki);
                let num_tech_scavs_on = sg_on ? hugeAdjust(wiki ? (global.galaxy?.scavenger?.on ?? 0) : gal_on['scavenger']) : 0;
                if (num_tech_scavs_on > 0){
                    let pirate_alien2 = piracy('gxy_alien2', false, false, wiki);
                    let uni = num_tech_scavs_on * pirate_alien2 / 4;
                    multiplier *= 1 + uni;
                }
                let teachVal = govActive('teacher',0);
                if (teachVal){
                    multiplier *= 1 + (teachVal / 100);
                }
                let athVal = govActive('athleticism',2);
                if (athVal){
                    multiplier *= 1 - (athVal / 100);
                }
                if (shrineBonusActive()){
                    let shrineBonus = getShrineBonus('know');
                    multiplier *= shrineBonus.mult;
                }
                let gain = (base * multiplier);
                if (global.tech['supercollider']){
                    let ratio = global.tech['tp_particles'] || (global.tech['particles'] && global.tech.particles >= 3) ? 12.5: 25;
                    gain *= (global.tech['supercollider'] / ratio) + 1;
                }
                if (decayPerks()){
                    if (global.space['satellite']){
                        gain *= 1 + hugeAdjust(global.space.satellite.count * 0.12);
                    }
                    if (global.tech['biotech'] && global.tech['biotech'] >= 1){
                        gain *= 2;
                    }
                }
                gain *= infiltratorFactor('city','university');
                gain = hugeAdjust(gain);
                return gain;
            },
            action(args){
                if (payCosts(this)){
                    global['resource']['Knowledge'].max += this.knowVal();
                    incrementStruct('university','city');
                    global.civic.professor.display = true;
                    global.civic.professor.max += jobScale(1);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['university','city']
                };
            }
        },
        library: {
            id: 'city-library',
            title(){ return loc('city_library'); },
            desc(){
                let planet = races[global.race.species].home;
                return loc('city_library_desc',[planet]);
            },
            type: 'science',
            category: 'science',
            reqs: { science: 2 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('library', r.offset, 45, 1.2); },
                Crystal(r={}){ return global.race.universe === 'magic' ? costMultiplier('library', r.offset, 2, 1.2) : 0; },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('library', r.offset, 4, 1.2) : 0; },
                Furs(r={}){ return costMultiplier('library', r.offset, 22, 1.2); },
                Plywood(r={}){ return costMultiplier('library', r.offset, 20, 1.2); },
                Brick(r={}){ return costMultiplier('library', r.offset, 15, 1.2); }
            },
            effect(){
                let gain = +(this.knowVal()).toFixed(0);
                let muckVal2 = govActive('muckraker',2);
                let know = muckVal2 ? (5 - muckVal2) : 5;
                if (global.race['autoignition']){
                    know -= traits.autoignition.vars()[0];
                    if (know < 0){
                        know = 0;
                    }
                }
                return `<div>${loc('city_max_knowledge',[gain.toLocaleString()])}</div><div>${loc('city_library_effect',[hugeEffect(know)])}</div>`;
            },
            knowVal(){
                let gain = 125;
                if (global.race['nearsighted']){
                    gain *= 1 - (traits.nearsighted.vars()[0] / 100);
                }
                if (global.race['studious']){
                    gain *= 1 + (traits.studious.vars()[1] / 100);
                }
                let fathom = fathomCheck('elven');
                if (fathom > 0){
                    gain *= 1 + (traits.studious.vars(1)[1] / 100 * fathom);
                }
                if (global.tech['science'] && global.tech['science'] >= 8){
                    gain *= 1.4;
                }
                if (global.tech['anthropology'] && global.tech['anthropology'] >= 2){
                    gain *= 1 + hugeAdjust(faithTempleCount() * 0.05);
                }
                if (global.tech['science'] && global.tech['science'] >= 5){
                    let sci_val = workerScale(global.civic.scientist.workers,'scientist');
                    if (global.race['high_pop']){
                        sci_val = highPopAdjust(sci_val);
                    }
                    gain *= 1 + (sci_val * 0.12);
                }
                let teachVal = govActive('teacher',0);
                if (teachVal){
                    gain *= 1 + (teachVal / 100);
                }
                let athVal = govActive('athleticism',2);
                if (athVal){
                    gain *= 1 - (athVal / 100);
                }
                let muckVal1 = govActive('muckraker',1);
                if (muckVal1){
                    gain *= 1 + (muckVal1 / 100);
                }
                gain *= infiltratorFactor('city','library');
                gain = hugeAdjust(gain);
                return gain;
            },
            action(args){
                if (payCosts(this)){
                    global['resource']['Knowledge'].max += this.knowVal();
                    incrementStruct('library','city');
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['library','city']
                };
            },
            flair: loc('city_library_flair')
        },
        wardenclyffe: {
            id: 'city-wardenclyffe',
            title(){ return wardenLabel(); },
            desc(){ return loc('city_wardenclyffe_desc'); },
            type: 'science',
            category: 'science',
            reqs: { high_tech: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('wardenclyffe', r.offset, 5000, 1.22); },
                Knowledge(r={}){ return costMultiplier('wardenclyffe', r.offset, global.race['logical'] ? (1000 - traits.logical.vars()[0]) : 1000, 1.22); },
                Crystal(r={}){ return global.race.universe === 'magic' ? costMultiplier('wardenclyffe', r.offset, 100, 1.22) : 0; },
                Copper(r={}){ return costMultiplier('wardenclyffe', r.offset, 500, 1.22); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('wardenclyffe', r.offset, 75, 1.22) : 0; },
                Cement(r={}){ return costMultiplier('wardenclyffe', r.offset, 350, 1.22); },
                Sheet_Metal(r={}){ return costMultiplier('wardenclyffe', r.offset, 125, 1.2); },
                Nanite(r={}){ return global.race['deconstructor'] ? costMultiplier('wardenclyffe', r.offset, 50, 1.18) : 0; },
            },
            effect(){
                let gain = +(this.knowVal()).toFixed(0);

                let desc = `<div>${loc('city_wardenclyffe_effect1',[jobScale(1),job_data.scientist.name()])}</div><div>${loc('city_max_knowledge',[gain.toLocaleString()])}</div>`;
                if (global.city.powered){
                    let pgain = +(this.knowVal(true)).toFixed(0);
                    if (global.tech.science >= 15){
                        desc = desc + `<div>${loc('city_wardenclyffe_effect4',[hugeEffect(2)])}</div>`;
                    }
                    if (global.race.universe === 'magic'){
                        let mana = spatialReasoning(this.storage.res('Mana') * this.storage.multiplier());
                        desc = desc + `<div>${loc('plus_max_resource',[mana,global.resource.Mana.name])}</div>`;
                    }
                    if (global.tech['broadcast']){
                        let morale = global.tech['broadcast'];
                        desc = desc + `<div class="has-text-caution">${loc('city_wardenclyffe_effect3',[this.powered(),pgain.toLocaleString(),hugeEffect(morale)])}</div>`
                    }
                    else {
                        desc = desc + `<div class="has-text-caution">${loc('city_wardenclyffe_effect2',[this.powered(),pgain.toLocaleString()])}</div>`;
                    }
                    if (global.race['artifical']){
                        let signal = spatialReasoning(this.storage.res('Food') * this.storage.multiplier());
                        desc = desc + `<div class="has-text-caution">${loc('city_transmitter_effect',[signal])}</div`;
                    }
                }
                return desc;
            },
            knowVal(powered){
                let gain = 1000;
                if (global.city.ptrait.includes('magnetic')){
                    gain += planetTraits.magnetic.vars()[1];
                }
                if (powered){
                    gain += global.tech['science'] >= 7 ? 1500 : 1000;
                }
                if (global.tech['supercollider']){
                    let ratio = global.tech['tp_particles'] || (global.tech['particles'] && global.tech['particles'] >= 3) ? 12.5: 25;
                    gain *= (global.tech['supercollider'] / ratio) + 1;
                }
                if (global.space['satellite']){
                    gain *= 1 + hugeAdjust(global.space.satellite.count * 0.04);
                }
                let athVal = govActive('athleticism',2);
                if (athVal){
                    gain *= 1 - (athVal / 100);
                }
                gain *= infiltratorFactor('city','wardenclyffe');
                gain = hugeAdjust(gain);
                return gain;
            },
            powered(){ return powerCostMod(2); },
            storage: {
                res(res){
                    let list = {
                        'Food': 250,
                        'Mana': 8
                    };
                    if (!global.race['artifical']){
                        delete list.Food;
                    }
                    if (global.race.universe !== 'Magic'){
                        delete list.Mana;
                    }
                    return res ? (list[res] || 0) : list;
                },
                multiplier(wiki){
                    return infiltratorFactor('city','wardenclyffe');
                },
                power_ratio(wiki){
                    return (p_on['wardenclyffe'] || 0) / (global.city.wardenclyffe?.count || 1) * this.multiplier(wiki);
                },
                mtype(res){
                    return res === 'Food' ? 'power_ratio' : 'multiplier';
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('wardenclyffe','city');
                    global.civic.scientist.display = true;
                    global.civic.scientist.max += jobScale(1);
                    global['resource']['Knowledge'].max += this.knowVal(powerOnNewStruct(this));
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['wardenclyffe','city']
                };
            },
            flair(){ return global.race.universe === 'magic' ? `<div>${loc('city_wizard_tower_flair')}</div>` :  (global.race['evil'] ? `<div>${loc('city_babel_flair')}</div>` : `<div>${loc('city_wardenclyffe_flair1')}</div><div>${loc('city_wardenclyffe_flair2')}</div>`); }
        },
        biolab: {
            id: 'city-biolab',
            title(){ return loc('city_biolab'); },
            desc(){ return `<div>${loc('city_biolab_desc')}</div><div class="has-text-special">${loc('requires_power')}</div>`; },
            type: 'science',
            category: 'science',
            reqs: { genetics: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('biolab', r.offset, 25000, 1.3); },
                Knowledge(r={}){ return costMultiplier('biolab', r.offset, 5000, 1.3); },
                Copper(r={}){ return costMultiplier('biolab', r.offset, 1250, 1.3); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('biolab', r.offset, 160, 1.3) : 0; },
                Alloy(r={}){ return costMultiplier('biolab', r.offset, 350, 1.3); }
            },
            effect(wiki){
                let gain = +(this.knowVal(wiki)).toFixed(0);
                return `<span>${loc('city_max_knowledge',[gain.toLocaleString()])}</span>, <span class="has-text-caution">${loc('minus_power',[this.powered()])}</span>`;
            },
            knowVal(wiki){
                let gain = 3000;
                if (global.portal['sensor_drone'] && global.tech['science'] >= 14){
                    gain *= 1 + hugeAdjust(wiki ? global.portal.sensor_drone.on : p_on['sensor_drone']) * 0.02;
                }
                if (global.tech['science'] >= 20){
                    gain *= 3;
                }
                if (global.tech['science'] >= 21){
                    gain *= 1.45;
                }
                if (global.tech['biotech'] >= 1){
                    gain *= 2.5;
                }
                if (global.race['elemental'] && traits.elemental.vars()[0] === 'frost'){
                    gain *= 1 + (traits.elemental.vars()[4] * global.resource[global.race.species].amount / 100);
                }
                gain *= infiltratorFactor('city','biolab');
                gain = hugeAdjust(gain);
                return gain;
            },
            powered(){ return powerCostMod(2); },
            action(args){
                if (payCosts(this)){
                    incrementStruct('biolab','city');
                    if (powerOnNewStruct(this)){
                        global.resource.Knowledge.max += this.knowVal();
                    }
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['biolab','city']
                };
            }
        },
        coal_power: {
            id: 'city-coal_power',
            title(){
                return global.race['environmentalist'] ? loc('city_hydro_power') : loc(global.race.universe === 'magic' ? 'city_mana_engine' : 'city_coal_power');
            },
            desc(){
                return global.race['environmentalist']
                    ? `<div>${loc('city_hydro_power_desc')}</div>`
                    : `<div>${loc(global.race.universe === 'magic' ? 'city_mana_engine_desc' : 'city_coal_power_desc')}</div><div class="has-text-special">${loc('requires_res',[loc(global.race.universe === 'magic' ? 'resource_Mana_name' : 'resource_Coal_name')])}</div>`;
            },
            type: 'power',
            category: 'utility',
            reqs: { high_tech: 2 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('coal_power', r.offset, 10000, dirt_adjust(1.22)); },
                Crystal(r={}){ return global.race.universe === 'magic' ? costMultiplier('coal_power', r.offset, 125, dirt_adjust(1.22)) : 0; },
                Copper(r={}){ return costMultiplier('coal_power', r.offset, 1800, dirt_adjust(1.22)) - 1000; },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('coal_power', r.offset, 175, dirt_adjust(1.22)) : 0; },
                Cement(r={}){ return costMultiplier('coal_power', r.offset, 600, dirt_adjust(1.22)); },
                Steel(r={}){ return costMultiplier('coal_power', r.offset, 2000, dirt_adjust(1.22)) - 1000; }
            },
            effect(){
                let power = -(this.powered());
                return global.race['environmentalist'] ? `+${power}MW` : `<span>+${power}MW.</span> <span class="has-text-caution">${loc(global.race.universe === 'magic' ? 'city_mana_engine_effect' : 'city_coal_power_effect',[+(this.p_fuel().a).toFixed(2)])}</span>`;
            },
            powered(wiki){
                let power = global.stats.achieve['dissipated'] && global.stats.achieve['dissipated'].l >= 1 ? -6 : -5;
                if (!wiki && global.race['environmentalist']){
                    power -= traits.environmentalist.vars()[0];
                }
                let dirt = govActive('dirty_jobs',1);
                if (dirt){ power -= dirt; }
                return powerModifier(power);
            },
            p_fuel(){
                if (global.race.universe === 'magic'){
                    return { r: 'Mana', a: global.race['environmentalist'] ? 0 : hugeAdjust(0.05) };
                }
                else {
                    return { r: 'Coal', a: global.race['environmentalist'] ? 0 : hugeAdjust(0.35) };
                }
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('coal_power','city');
                    powerOnNewStruct(this);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['coal_power','city']
                };
            },
        },
        oil_power: {
            id: 'city-oil_power',
            title(){
                return global.race['environmentalist'] ? loc('city_wind_power') : loc('city_oil_power');
            },
            desc(){
                return global.race['environmentalist']
                    ? `<div>${loc('city_wind_power_desc')}</div>`
                    : `<div>${loc('city_oil_power_desc')}</div><div class="has-text-special">${loc('requires_res',[global.resource.Oil.name])}</div>`
            },
            type: 'power',
            category: 'utility',
            reqs: { oil: 3 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('oil_power', r.offset, 50000, dirt_adjust(1.22)); },
                Copper(r={}){ return costMultiplier('oil_power', r.offset, 6500, dirt_adjust(1.22)) + 1000; },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('oil_power', r.offset, 180, dirt_adjust(1.22)) : 0; },
                Aluminium(r={}){ return costMultiplier('oil_power', r.offset, 12000, dirt_adjust(1.22)); },
                Cement(r={}){ return costMultiplier('oil_power', r.offset, 5600, dirt_adjust(1.22)) + 1000; }
            },
            effect(){
                let power = -(this.powered());
                return global.race['environmentalist'] ? `+${power}MW` : `<span>+${power}MW.</span> <span class="has-text-caution">${loc('city_oil_power_effect',[+(this.p_fuel().a).toFixed(2)])}</span>`;
            },
            powered(wiki){
                let power = 0;
                if (global.stats.achieve['dissipated'] && global.stats.achieve['dissipated'].l >= 3){
                    power = global.stats.achieve['dissipated'].l >= 5 ? -8 : -7;
                }
                else {
                    power = -6;
                }
                if (!wiki && global.race['environmentalist']){
                    power -= traits.environmentalist.vars()[0];
                    if (global.city.calendar.wind === 1){
                        power -= 1;
                    }
                    else {
                        power += 1;
                    }
                }
                let dirt = govActive('dirty_jobs',1);
                if (dirt){ power -= dirt; }
                return powerModifier(power);
            },
            p_fuel(){ return { r: 'Oil', a: global.race['environmentalist'] ? 0 : hugeAdjust(0.65) }; },
            action(args){
                if (payCosts(this)){
                    incrementStruct('oil_power','city');
                    powerOnNewStruct(this);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['oil_power','city']
                };
            },
        },
        fission_power: {
            id: 'city-fission_power',
            title(){ return loc('city_fission_power'); },
            desc(){ return `<div>${loc('city_fission_power_desc')}</div><div class="has-text-special">${loc('requires_res',[global.resource.Uranium.name])}</div>`; },
            type: 'power',
            category: 'utility',
            reqs: { high_tech: 5 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('fission_power', r.offset, 250000, 1.36); },
                Copper(r={}){ return costMultiplier('fission_power', r.offset, 13500, 1.36); },
                Iron(r={}){ return global.city.ptrait.includes('unstable') ? costMultiplier('fission_power', r.offset, 1750, 1.36) : 0; },
                Cement(r={}){ return costMultiplier('fission_power', r.offset, 10800, 1.36); },
                Titanium(r={}){ return costMultiplier('fission_power', r.offset, 7500, 1.36); }
            },
            effect(){
                return `<span>+${-(this.powered())}MW.</span> <span class="has-text-caution">${loc('city_fission_power_effect',[+(this.p_fuel().a).toFixed(2)])}</span>`;
            },
            powered(){ return powerModifier(global.tech['uranium'] >= 4 ? -18 : -14); },
            p_fuel(){ return { r: 'Uranium', a: hugeAdjust(0.1) }; },
            action(args){
                if (payCosts(this)){
                    incrementStruct('fission_power','city');
                    powerOnNewStruct(this);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['fission_power','city']
                };
            },
        },
        mass_driver: {
            id: 'city-mass_driver',
            title(){ return loc('city_mass_driver'); },
            desc(){ return `<div>${loc('city_mass_driver_desc')}</div><div class="has-text-special">${loc('requires_power')}</div>`; },
            type: 'mining',
            category: 'utility',
            reqs: { mass: 1 },
            not_trait: ['cataclysm','lone_survivor'],
            cost: {
                Money(r={}){ return costMultiplier('mass_driver', r.offset, 375000, 1.32); },
                Copper(r={}){ return costMultiplier('mass_driver', r.offset, 33000, 1.32); },
                Iron(r={}){ return costMultiplier('mass_driver', r.offset, 42500, 1.32); },
                Iridium(r={}){ return costMultiplier('mass_driver', r.offset, 2200, 1.32); }
            },
            effect(){
                let exo = global.tech.mass >= 2 ? `<div>${loc('city_mass_driver_effect2',[hugeEffect(1, 1, 3),job_data.scientist.name()])}</div>` : '';
                let effect = (1 - (global.race['truepath'] ? 0.94 : 0.95) ** hugeAdjust(1)) * 100;
                return `${exo}<span>${loc('city_mass_driver_effect',[+(effect).toFixed(1),flib('name')])}</span> <span class="has-text-caution">${loc('minus_power',[this.powered()])}</span>`;
            },
            powered(){
                let power = global.stats.achieve['dissipated'] && global.stats.achieve['dissipated'].l >= 4 ? 4 : 5;
                return powerCostMod(global.tech.mass >= 2 ? power - 1 : power);
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('mass_driver','city');
                    powerOnNewStruct(this);
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0, on: 0 },
                    p: ['mass_driver','city']
                };
            }
        },
        giant_thrusters: {
            id: 'city-giant_thrusters',
            title(){ return loc('city_giant_thrusters'); },
            desc(){ return loc('city_giant_thrusters_desc'); },
            type: 'megaproject',
            category: 'utility',
            reqs: { thrusters: 2 },
            queue_size: 5,
            queue_complete(){ return 100 - global.city.giant_thrusters.count; },
            cost: {
                Money(r={}){ return ((r.offset || 0) + (global.city.hasOwnProperty('giant_thrusters') ? global.city.giant_thrusters.count : 0)) < 100 ? 380000000 : 0; },
                Steel(r={}){ return ((r.offset || 0) + (global.city.hasOwnProperty('giant_thrusters') ? global.city.giant_thrusters.count : 0)) < 100 ? 7000000 : 0; },
                Mythril(r={}){ return ((r.offset || 0) + (global.city.hasOwnProperty('giant_thrusters') ? global.city.giant_thrusters.count : 0)) < 100 ? 400000 : 0; },
                Infernite(r={}){ return !global.race['truepath'] && ((r.offset || 0) + (global.city.hasOwnProperty('giant_thrusters') ? global.city.giant_thrusters.count : 0)) < 100 ? 1200000 : 0; },
                Unobtainium(r={}){ return global.race['truepath'] && ((r.offset || 0) + (global.city.hasOwnProperty('giant_thrusters') ? global.city.giant_thrusters.count : 0)) < 100 ? 20000 : 0; }
            },
            effect(wiki){
                let effectText = '';
                let count = (wiki?.count ?? 0) + (global.city.hasOwnProperty('giant_thrusters') ? global.city.giant_thrusters.count : 0);
                if (count < 100){
                    let remain = 100 - count;
                    effectText += `<div class="has-text-special">${loc('space_dwarf_collider_effect2',[remain])}</div>`;
                }
                return effectText;
            },
            action(args){
                if (payCosts(this)){
                    if (global.city.giant_thrusters.count < 100){
                        incrementStruct('giant_thrusters','city');
                        if(global.city.thruster_fuel.count >= 500 && global.city.giant_thrusters.count >= 100){
                            global.tech['thrusters'] = 3;
                            drawCity();
                        }
                        return true;
                    }
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['giant_thrusters','city']
                };
            }
        },
        thruster_fuel: {
            id: 'city-thruster_fuel',
            title(){ return loc('city_thruster_fuel'); },
            desc(){ return loc('city_thruster_fuel_desc'); },
            type: 'megaproject',
            category: 'utility',
            reqs: { thrusters: 2 },
            queue_size: 20,
            queue_complete(){ return 500 - global.city.thruster_fuel.count; },
            cost: {
                Oil(r={}){ return ((r.offset || 0) + (global.city.hasOwnProperty('thruster_fuel') ? global.city.thruster_fuel.count : 0)) < 500 ? 6000000 : 0; },
                Helium_3(r={}){ return ((r.offset || 0) + (global.city.hasOwnProperty('thruster_fuel') ? global.city.thruster_fuel.count : 0)) < 500 ? 3000000 : 0; },
                Deuterium(r={}){ return !global.race['truepath'] && ((r.offset || 0) + (global.city.hasOwnProperty('thruster_fuel') ? global.city.thruster_fuel.count : 0)) < 500 ? 2000000 : 0; }
            },
            effect(wiki){
                let effectText = '';
                let count = (wiki?.count ?? 0) + (global.city.hasOwnProperty('thruster_fuel') ? global.city.thruster_fuel.count : 0);
                if (count < 500){
                    let remain = 500 - count;
                    effectText += `<div class="has-text-special">${loc('space_dwarf_collider_effect2',[remain])}</div>`;
                }
                return effectText;
            },
            action(args){
                if (payCosts(this)){
                    if (global.city.thruster_fuel.count < 500){
                        incrementStruct('thruster_fuel','city');
                        if(global.city.thruster_fuel.count >= 500 && global.city.giant_thrusters.count >= 100){
                            global.tech['thrusters'] = 3;
                            drawCity();
                        }
                        return true;
                    }
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['thruster_fuel','city']
                };
            }
        },
        thruster_launch: {
            id: 'city-thruster_launch',
            title(){ return loc('city-thruster_launch'); },
            desc(){ return loc('city-thruster_launch_desc'); },
            type: 'megaproject',
            category: 'utility',
            reqs: { thrusters: 3 },
            queue_complete(){ return 0; },
            no_multi: true,
            cost: {},
            effect(){
                return thrusterProjection();
            },
            action(args){
                if (payCosts(this)){
                    if (!global['sim']){
                        writeBackup();
                    }
                    if (webWorker.w){
                        webWorker.w.terminate();
                    }
                    $('#main').addClass('blast');
                    $('#city-thruster_launch .button').addClass('blast_burn');
                    setTimeout(function(){
                        $('#main').addClass('away');
                        $('#city-thruster_launch .button').addClass('away_burn');
                    }, 2000);
                    setTimeout(function(){
                        blast_away();
                    }, 5000);
                    return true;
                }
                return false;
            }
        },
        replicator: {
            id: 'city-replicator',
            title(){ return loc('tech_replicator'); },
            desc(){ return loc('tech_replicator'); },
            category: 'utility',
            reqs: { special_hack: 1 },
            cost: {},
            wiki: false,
            effect(){
                return 'fake structure';
            },
            powered(){
                return 1;
            },
            action(args){
                return false;
            }
        },
    },
    tech: techList(),
    arpa: arpa('PhysicsTech'),
    genes: arpa('GeneTech'),
    blood: arpa('BloodTech'),
    space: spaceTech(),
    interstellar: interstellarTech(),
    galaxy: galaxyTech(),
    starDock: {
        probes: {
            id: 'starDock-probes',
            title(){ return loc('star_dock_probe'); },
            desc(){
                return `<div>${loc('star_dock_probe_desc')}</div>`;
            },
            type: 'ship',
            reqs: { genesis: 4 },
            cost: {
                Money(r={}){ return costMultiplier('probes', r.offset, 350000, global.race['truepath'] ? 1.125 : 1.25,'starDock'); },
                Alloy(r={}){ return costMultiplier('probes', r.offset, 75000, global.race['truepath'] ? 1.125 : 1.25,'starDock'); },
                Polymer(r={}){ return costMultiplier('probes', r.offset, 85000, global.race['truepath'] ? 1.125 : 1.25,'starDock'); },
                Iridium(r={}){ return costMultiplier('probes', r.offset, 12000, global.race['truepath'] ? 1.125 : 1.25,'starDock'); },
                Mythril(r={}){ return costMultiplier('probes', r.offset, 3500, global.race['truepath'] ? 1.125 : 1.25,'starDock'); },
            },
            effect(){
                return `<div>${loc('star_dock_probe_effect')}</div>`;
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('probes','starDock');
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['probes','starDock']
                };
            }
        },
        geck: {
            id: 'starDock-geck',
            title(){ return loc('tech_geck'); },
            desc(){
                return `<div>${loc('tech_geck_desc')}</div>`;
            },
            type: 'ship',
            reqs: { geck: 1 },
            condition(){
                return global.stats.achieve['lamentis'] && global.stats.achieve.lamentis.l >= 5 ? true : false;
            },
            queue_complete(){ return 0; },
            no_multi: true,
            cost: {
                Money(r={}){ return costMultiplier('geck', r.offset, 1000000, 1.25,'starDock'); },
                Elerium(r={}){ return costMultiplier('geck', r.offset, 1000, 1.25,'starDock'); },
                Plasmid(r={}){ return costMultiplier('geck', r.offset, 25, 1.4,'starDock'); },
            },
            effect(){
                return `<div>${loc('star_dock_geck_effect')}</div>`;
            },
            action(args){
                if (payCosts(this)){
                    incrementStruct('geck','starDock');
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['geck','starDock']
                };
            }
        },
        seeder: {
            id: 'starDock-seeder',
            title(){ return global.race['cataclysm'] ? loc('star_dock_exodus') : loc('star_dock_seeder'); },
            desc(){
                let label = global.race['cataclysm'] ? loc('star_dock_exodus') : loc('star_dock_seeder');
                if (global.starDock['seeder'] && global.starDock.seeder.count >= 100){
                    return `<div>${label}</div><div class="has-text-special">${loc('star_dock_seeder_desc2')}</div>`;
                }
                else {
                    return `<div>${label}</div><div class="has-text-special">${loc('star_dock_seeder_desc1')}</div>`;
                }
            },
            type: 'ship',
            reqs: { genesis: 5 },
            queue_size: 10,
            queue_complete(){ return 100 - global.starDock.seeder.count; },
            cost: {
                Money(r={}){ return ((r.offset || 0) + (global.starDock.hasOwnProperty('seeder') ? global.starDock.seeder.count : 0)) < 100 ? 100000 : 0; },
                Steel(r={}){ return ((r.offset || 0) + (global.starDock.hasOwnProperty('seeder') ? global.starDock.seeder.count : 0)) < 100 ? 25000 : 0; },
                Neutronium(r={}){ return ((r.offset || 0) + (global.starDock.hasOwnProperty('seeder') ? global.starDock.seeder.count : 0)) < 100 ? 240 : 0; },
                Elerium(r={}){ return ((r.offset || 0) + (global.starDock.hasOwnProperty('seeder') ? global.starDock.seeder.count : 0)) < 100 ? 10 : 0; },
                Nano_Tube(r={}){ return ((r.offset || 0) + (global.starDock.hasOwnProperty('seeder') ? global.starDock.seeder.count : 0)) < 100 ? 12000 : 0; },
            },
            effect(wiki){
                let count = (wiki?.count ?? 0) + (global.starDock['seeder'] ? global.starDock.seeder.count : 0);
                let remain = count < 100 ? loc('star_dock_seeder_status1',[100 - count]) : loc('star_dock_seeder_status2');
                return `<div>${global.race['cataclysm'] ? loc('star_dock_exodus_effect') : loc('star_dock_seeder_effect')}</div><div class="has-text-special">${remain}</div>`;
            },
            action(args){
                if (global.starDock.seeder.count < 100 && payCosts(this)){
                    incrementStruct('seeder','starDock');
                    if (global.starDock.seeder.count >= 100){
                        global.tech.genesis = 6;
                        clearPopper(`starDock-seeder`);
                        clearElement($('#modalBox'));
                        let c_action = actions.space.spc_gas.star_dock;
                        drawModal(c_action,'star_dock');
                    }
                    return true;
                }
                return false;
            },
            struct(){
                return {
                    d: { count: 0 },
                    p: ['seeder','starDock']
                };
            }
        },
        prep_ship: {
            id: 'starDock-prep_ship',
            title(){ return loc('star_dock_prep'); },
            desc(){
                let label = global.race['cataclysm'] ? loc('star_dock_prep_cata_desc') : loc('star_dock_prep_desc');
                return `<div>${label}</div><div class="has-text-danger">${loc('star_dock_genesis_desc2')}</div>`;
            },
            reqs: { genesis: 6 },
            queue_complete(){ return 0; },
            cost: {
                Helium_3(r={}){ return +fuel_adjust(global.race['gravity_well'] ? 150000 : 75000,false,r.wiki).toFixed(0); }
            },
            effect(){
                let gains = calcPrestige('bioseed');
                let plasmidType = global.race.universe === 'antimatter' ? loc('resource_AntiPlasmid_plural_name') : loc('resource_Plasmid_plural_name');
                let label = global.race['cataclysm'] ? loc('star_dock_prep_cata_effect') : loc('star_dock_prep_effect');
                return `<div>${label}</div><div class="has-text-special">${loc('star_dock_genesis_effect2',[gains.plasmid,plasmidType])}</div><div class="has-text-special">${loc('star_dock_genesis_effect3',[gains.phage])}</div>`;
            },
            action(args){
                if (payCosts(this)) {
                    global.tech['genesis'] = 7;
                    clearPopper(`starDock-prep_ship`);
                    clearElement($('#modalBox'));
                    let c_action = actions.space.spc_gas.star_dock;
                    drawModal(c_action,'star_dock');
                    return true;
                }
                return false;
            },
        },
        launch_ship: {
            id: 'starDock-launch_ship',
            title(){ return loc('star_dock_genesis'); },
            desc(){
                let label = global.race['cataclysm'] ? loc('star_dock_prep_cata_effect') : loc('star_dock_genesis_desc1');
                return `<div>${label}</div><div class="has-text-danger">${loc('star_dock_genesis_desc2')}</div>`;
            },
            reqs: { genesis: 7 },
            queue_complete(){ return 0; },
            cost: {},
            effect(){
                let gains = calcPrestige('bioseed');
                let plasmidType = global.race.universe === 'antimatter' ? loc('resource_AntiPlasmid_plural_name') : loc('resource_Plasmid_plural_name');
                let label = global.race['cataclysm'] ? loc('star_dock_genesis_cata_effect1') : loc('star_dock_genesis_effect1');
                return `<div>${label}</div><div class="has-text-special">${loc('star_dock_genesis_effect2',[gains.plasmid,plasmidType])}</div><div class="has-text-special">${loc('star_dock_genesis_effect3',[gains.phage])}</div>`;
            },
            action(args){
                bioseed();
                return false;
            },
        },
    },
    portal: fortressTech(),
    tauceti: tauCetiTech(),
    eden: edenicTech(),
    underground: undergroundTech(),
    surface: surfaceTech()
};

export function setChallengeScreen(){
    let list = $(`#evolution .evolving`).nextAll();
    Object.values(list).forEach(function(elm){
        clearElement($(elm),true);
    });
    clearElement($(`#evolution .evolving`),true);
    global.evolution['bunker'] = { count: 1 };
    removeAction(actions.evolution.bunker.id);
    evoProgress();
    if (global.race['truepath'] || global.race['lone_survivor']){
        global.evolution['nerfed'] = { count: 0 };
        global.evolution['badgenes'] = { count: 0 };
    }
    else {
        if (global.race.universe === 'antimatter'){
            global.evolution['mastery'] = { count: 0 };
        }
        else {
            global.evolution['plasmid'] = { count: 0 };
        }
        global.evolution['crispr'] = { count: 0 };
    }
    global.evolution['trade'] = { count: 0 };
    global.evolution['craft'] = { count: 0 };
    global.evolution['junker'] = { count: 0 };
    global.evolution['joyless'] = { count: 0 };
    global.evolution['steelen'] = { count: 0 };
    if (global.stats.achieve['whitehole'] || global['sim']){
        global.evolution['decay'] = { count: 0 };
    }
    if (global.stats.achieve['ascended'] || global['sim']){
        global.evolution['emfield'] = { count: 0 };
    }
    if (global.stats.achieve['scrooge'] || global['sim']){
        global.evolution['inflation'] = { count: 0 };
    }
    if (global.stats.achieve['shaken'] || global['sim']){
        global.evolution['cataclysm'] = { count: 0 };
    }
    if (global.stats.achieve['whitehole'] || global.stats.achieve['ascended'] || global['sim']){
        global.evolution['banana'] = { count: 0 };
        global.evolution['orbit_decay'] = { count: 0 };
    }
    if (global.race.universe === 'standard' && (global.stats.achieve['whitehole'] || global['sim'])){
        //global.evolution['nonstandard'] = { count: 0 };
    }
    if (global.race.universe === 'heavy' && ((global.stats.achieve['seeder'] && global.stats.achieve.seeder['h']) || global['sim'])){
        global.evolution['gravity_well'] = { count: 0 };
    }
    if (global.race.universe === 'magic' && ((global.stats.achieve['ascended'] && global.stats.achieve.ascended['mg']) || global['sim'])){
        global.evolution['witch_hunter'] = { count: 0 };
    }
    if (global.race.universe === 'evil' && ((global.stats.achieve['godslayer'] && global.stats.achieve.godslayer['e']) || global['sim'])){
        global.evolution['warlord'] = { count: 0 };
    }
    if (global.stats.achieve['ascended'] || global.stats.achieve['corrupted'] || global['sim']){
        global.evolution['truepath'] = { count: 0 };
    }
    if ((global.stats.achieve['ascended'] || global.stats.achieve['corrupted']) && global.stats.achieve['extinct_junker'] || global['sim']){
        global.evolution['sludge'] = { count: 0 };
    }
    if (global.stats.achieve['godslayer'] && global.stats.achieve['extinct_sludge'] || global['sim']){
        global.evolution['ultra_sludge'] = { count: 0 };
    }
    if (global.stats.achieve['bluepill'] || global['sim']){
        global.evolution['simulation'] = { count: 0 };
    }
    if (global.stats.achieve['retired'] || global['sim']){
        global.evolution['lone_survivor'] = { count: 0 };
    }
    if(global.stats.achieve['corrupted'] || global['sim']){
        global.evolution['fasting'] = { count:0 };
    }
    if(global.stats.achieve['gone'] || global['sim']){
        global.evolution['iceage'] = { count:0 };
    }
    challengeGeneHeader();
    if (global.race['truepath'] || global.race['lone_survivor']){
        addAction('evolution','nerfed');
    }
    else {
        if (global.race.universe === 'antimatter'){
            addAction('evolution','mastery');
        }
        else {
            addAction('evolution','plasmid');
        }
    }
    addAction('evolution','trade');
    addAction('evolution','craft');
    if (global.race['truepath'] || global.race['lone_survivor']){
        addAction('evolution','badgenes');
    }
    else {
        addAction('evolution','crispr');
    }
    challengeActionHeader();
    addAction('evolution','joyless');
    addAction('evolution','steelen');
    if (global.stats.achieve['whitehole'] || global['sim']){
        addAction('evolution','decay');
    }
    if (global.stats.achieve['ascended'] || global['sim']){
        addAction('evolution','emfield');
    }
    if (global.stats.achieve['scrooge'] || global['sim']){
        addAction('evolution','inflation');
    }
    if ((global.stats.achieve['ascended'] || global.stats.achieve['corrupted']) && global.stats.achieve['extinct_junker'] || global['sim']){
        addAction('evolution','sludge');
    }
    if (global.stats.achieve['godslayer'] && global.stats.achieve['extinct_sludge'] || global['sim']){
        addAction('evolution','ultra_sludge');
    }
    if (global.stats.achieve['whitehole'] || global.stats.achieve['ascended'] || global['sim']){
        addAction('evolution','orbit_decay');
    }
    if (global.race.universe === 'standard' && (global.stats.achieve['whitehole'] || global['sim'])){
        //addAction('evolution','nonstandard');
    }
    if (global.race.universe === 'heavy' && ((global.stats.achieve['seeder'] && global.stats.achieve.seeder['h']) || global['sim'])){
        addAction('evolution','gravity_well');
    }
    if (global.race.universe === 'magic' && ((global.stats.achieve['ascended'] && global.stats.achieve.ascended['mg']) || global['sim'])){
        addAction('evolution','witch_hunter');
    }
    if (global.hasOwnProperty('beta') && !global['sim']){
        addAction('evolution','simulation');
    }
    scenarioActionHeader();
    addAction('evolution','junker');
    if (global.stats.achieve['shaken'] || global['sim']){
        addAction('evolution','cataclysm');
    }
    if (global.stats.achieve['whitehole'] || global.stats.achieve['ascended'] || global['sim']){
        addAction('evolution','banana');
    }
    if (global.stats.achieve['ascended'] || global.stats.achieve['corrupted'] || global['sim']){
        addAction('evolution','truepath');
    }
    if (global.stats.achieve['retired'] || global['sim']){
        addAction('evolution','lone_survivor');
    }
    if(global.stats.achieve['corrupted'] || global['sim']){
        addAction('evolution','fasting');
    }
    if(global.stats.achieve['gone'] || global['sim']){
        addAction('evolution','iceage');
    }
    if (global.race.universe === 'evil' && ((global.stats.achieve['godslayer'] && global.stats.achieve.godslayer['e']) || global['sim'])){
        addAction('evolution','warlord');
    }
    if (global['sim']){
        exitSimulation();
    }
    else if (global.race['simulation']){
        configSimulation();
    }

    if (global.race['warlord']){
        ['custom','hybrid','nano','sentience'].forEach(function(r){
            if ($(`#evolution-${r}`).length > 0){
                $(`#evolution-${r}`).addClass('disabled');
            }
        });
    }
    else {
        ['custom','hybrid','nano','sentience'].forEach(function(r){
            if ($(`#evolution-${r}`).length > 0 && $(`#evolution-${r}`).hasClass('disabled')){
                $(`#evolution-${r}`).removeClass('disabled');
            }
        });
    }
}

export function buildTemplate(key, region){
    let tName = global.race['orbit_decay'] ? 'orbit_decayed' : (global.race['warlord'] ? 'warlord' : 'cataclysm');

    let tKey = function(a,k,r){
        if (r === 'space' || r === 'portal'){
            if (a.hasOwnProperty('trait')){
                a.trait.push(k);
            }
            else {
                a['trait'] = [k];
            }
        }
        else if (r === 'tauceti'){
            a.reqs['isolation'] = 1;
        }
        else {
            if (a.hasOwnProperty('not_trait')){
                a.not_trait.push(k);
            }
            else {
                a['not_trait'] = [k];
            }
        }
        return a;
    };

    switch (key){
        case 'stone':
        {
            let action = {
                id: `${region}-stone`,
                title(){
                    if (global.tech['conjuring'] && global.tech['conjuring'] >= 2){
                        return loc(`city_conjour`,[global.resource.Stone.name]);
                    }
                    else {
                        return loc(`city_gather`,[global.resource.Stone.name]);
                    }                
                },
                desc(){
                    let gain = this.val(false);
                    if (global.tech['conjuring'] && global.tech['conjuring'] >= 2){
                        return loc('city_stone_conjour_desc',[gain,global.resource.Stone.name]);
                    }
                    else if(global.race['iceage']){
                        return loc('city_stone_iceage_desc',[gain]);
                    }
                    else {
                        return loc(global.race['sappy'] && !global.race['iceage'] ? 'city_amber_desc' : 'city_stone_desc',[gain,global.resource.Stone.name]);
                    }                
                },
                category: 'outskirts',
                reqs: { primitive: 2 },
                not_trait: ['cataclysm','lone_survivor'],
                queue_complete(){ return 0; },
                cost: {
                    Mana(){ return global.tech['conjuring'] && global.tech['conjuring'] >= 2 ? 1 : 0; },
                },
                action(args){
                    if (!global.settings.pause){
                        if (global['resource']['Stone'].amount < global['resource']['Stone'].max){
                            modRes('Stone',this.val(true),true);
                        }
                        global.stats.cstone++;
                        global.stats.tstone++;
                    }
                    return false;
                },
                val(spend){
                    let gain = global.race['strong'] ? traits.strong.vars()[0] : 1;
                    if (global.genes['enhance']){
                        gain *= 2;
                    }
                    if (global.tech['conjuring'] && global.tech['conjuring'] >= 2 && global.resource.Mana.amount >= 1){
                        gain *= 10;
                        if (global['resource']['Stone'].amount < global['resource']['Stone'].max && spend){
                            modRes('Mana',-1,true);
                        }
                    }
                    return +(gain).toFixed(1);
                },
                touchlabel: loc(`harvest`)
            }
            return tKey(action,tName,region);
        }
        case 'chrysotile':
        {
            let action = {
                id: `${region}-chrysotile`,
                title(){
                    if (global.tech['conjuring'] && global.tech['conjuring'] >= 2){
                        return loc('city_chrysotile_conjour');
                    }
                    else {
                        return loc(`city_gather`,[global.resource.Chrysotile.name]);
                    }                
                },
                desc(){
                    let gain = this.val(false);
                    if (global.tech['conjuring'] && global.tech['conjuring'] >= 2){
                        return loc('city_stone_conjour_desc',[gain,global.resource.Chrysotile.name]);
                    }
                    else {
                        return loc('city_stone_desc',[gain,global.resource.Chrysotile.name]);
                    }                
                },
                category: 'outskirts',
                reqs: { primitive: 2 },
                trait: ['smoldering'],
                not_trait: ['cataclysm','lone_survivor'],
                queue_complete(){ return 0; },
                cost: {
                    Mana(){ return global.tech['conjuring'] && global.tech['conjuring'] >= 2 ? 1 : 0; },
                },
                action(args){
                    if (!global.settings.pause){
                        if (global['resource']['Chrysotile'].amount < global['resource']['Chrysotile'].max){
                            modRes('Chrysotile',this.val(true),true);
                        }
                    }
                    return false;
                },
                val(spend){
                    let gain = global.race['strong'] ? traits.strong.vars()[0] : 1;
                    if (global.genes['enhance']){
                        gain *= 2;
                    }
                    if (global.tech['conjuring'] && global.tech['conjuring'] >= 2 && global.resource.Mana.amount >= 1){
                        gain *= 10;
                        if (global['resource']['Chrysotile'].amount < global['resource']['Chrysotile'].max && spend){
                            modRes('Mana',-1,true);
                        }
                    }
                    return +(gain).toFixed(1);
                },
                touchlabel: loc(`harvest`)
            }
            return tKey(action,tName,region);
        }
        case 'food':
        {
            let action = {
                id: `${region}-food`,
                title(){
                    let hallowed = getHalloween();
                    if (hallowed.active){
                        return global.tech['conjuring'] ? loc('city_trick_conjure') : loc('city_trick');
                    }
                    else {
                        return global.tech['conjuring'] ? loc('city_food_conjure') : loc('city_food');
                    }
                },
                desc(){
                    let gain = this.val(false);
                    let hallowed = getHalloween();
                    if(global.race['fasting']){
                        return loc('city_food_fasting',[global.resource.Food.name]);
                    }
                    if (hallowed.active){
                        return global.tech['conjuring'] ? loc('city_trick_conjure_desc',[gain]) : loc('city_trick_desc',[gain]);
                    }
                    else {
                        return global.tech['conjuring'] ? loc('city_food_conjure_desc',[gain]) : loc('city_food_desc',[gain]);
                    }
                },
                category: 'outskirts',
                reqs: { primitive: 1 },
                not_trait: ['cataclysm','artifical'],
                condition(){
                    let hallowed = getHalloween();
                    if (hallowed && global.race['soul_eater'] && !global.race['evil']){
                        return true;
                    }
                    return global.race['soul_eater'] && !global.race['iceage'] ? false : true;
                },
                queue_complete(){ return 0; },
                cost: {
                    Mana(){ return global.tech['conjuring'] ? 1 : 0; },
                },
                action(args){
                    if (!global.settings.pause){
                        if(global['resource']['Food'].amount < global['resource']['Food'].max && !global.race['fasting']){
                            modRes('Food',this.val(true),true);
                        }
                        global.stats.cfood++;
                        global.stats.tfood++;
                    }
                    return false;
                },
                val(spend){
                    let gain = global.race['strong'] ? traits.strong.vars()[0] : 1;
                    if (global.genes['enhance']){
                        gain *= 2;
                    }
                    if (global.tech['conjuring'] && global.resource.Mana.amount >= 1){
                        gain *= 10;
                        if (global['resource']['Food'].amount < global['resource']['Food'].max && spend){
                            modRes('Mana',-1,true);
                        }
                    }
                    return +(gain).toFixed(1);
                },
                touchlabel: loc(`harvest`)
            }
            return tKey(action,tName,region);
        }
        case 'slave_market':
        {
            let action = {
                id: `${region}-slave_market`,
                title(){ return loc('city_slaver_market',[global.resource.Slave.name]); },
                desc(){ return loc('city_slaver_market_desc',[global.resource.Slave.name]); },
                category: 'outskirts',
                reqs: { slaves: 2 },
                trait: ['slaver'],
                not_trait: ['cataclysm','lone_survivor'],
                inflation: false,
                cost: {
                    Money(){ return 25000; },
                },
                queue_complete(){ return global.city['slave_pen'] ? Math.floor(hugeAdjust(global.city.slave_pen.count * 4)) - global.resource.Slave.amount : 0; },
                action(args){
                    if (global.city['slave_pen'] && Math.floor(hugeAdjust(global.city.slave_pen.count * 4)) > global.resource.Slave.amount){
                        if (payCosts(this)){
                            global.resource.Slave.amount++;
                            return true;
                        }
                    }
                    return false;
                },
                touchlabel: loc(`purchase`)
            }
            return tKey(action,tName,region);
        }
        case 'bonfire':
        {
            let action = {
                id: `${region}-bonfire`,
                title(){ return loc('city_bonfire'); },
                desc(){ return loc('city_bonfire_desc'); },
                category: 'outskirts',
                wiki: false,
                reqs: { primitive: 3  },
                condition(){
                    return eventActive(`summer`);
                },
                queue_complete(){ return 0; },
                effect(){
                    let morale = (global.resource.Thermite.diff * 2.5) / (global.resource.Thermite.diff * 2.5 + 500) * 500;
                    let thermite = 100000 + global.stats.reset * 9000;
                    if (thermite > 1000000){ thermite = 1000000; }
                    let goal = global.resource.Thermite.amount < thermite ? `<div class="has-text-warning">${loc('city_bonfire_effect3',[(thermite).toLocaleString()])}</div><div class="has-text-caution">${loc('city_bonfire_effect4',[(+(global.resource.Thermite.amount).toFixed(0)).toLocaleString(),(thermite).toLocaleString()])}</div>` : ``;
                    return `<div>${loc(`city_bonfire_effect`,[global.resource.Thermite.diff])}</div><div>${loc(`city_bonfire_effect2`,[+(morale).toFixed(1)])}</div>${goal}`;
                },
                action(args){
                    return false;
                },
                flair(){
                    return loc(`city_bonfire_flair`);
                }
            };
            return tKey(action,tName,region);
        }
        case 'firework':
        {
            let action = {
                id: `${region}-firework`,
                title(){ return loc('city_firework'); },
                desc(){ return loc('city_firework'); },
                category: 'outskirts',
                wiki: false,
                reqs: { mining: 3 },
                condition(){
                    return eventActive(`firework`) && global[region].firework && (global.tech['cement'] || global.race['flier']);
                },
                cost: {
                    Money(){ return global[region].firework.count === 0 ? 50000 : 0; },
                    Iron(){ return global[region].firework.count === 0 ? 7500 : 0; },
                    Cement(){ return global[region].firework.count === 0 ? 10000 : 0; }
                },
                queue_complete(){ return 1 - global[region].firework.count; },
                switchable(){ return true; },
                effect(){
                    return global[region].firework.count === 0 ? loc(`city_firework_build`) : loc(`city_firework_effect`);
                },
                action(args){
                    if (global[region].firework.count === 0 && payCosts(this)){
                        global[region].firework.count = 1;
                        return true;
                    }
                    return false;
                }
            };
            return tKey(action,tName,region);
        }
        case 'assembly':
        {
            let assemblyCostAdjust = function(v){
                let cost = highPopAdjust(v);
                if (global.race['promiscuous']){
                    cost /= 1 + (geneVars('promiscuous')[1] / 100 * global.race['promiscuous']);
                }
                return Math.round(cost);
            }
            let action = {
                id: `${region}-assembly`,
                title(){ return loc('city_assembly'); },
                desc(){ return loc('city_assembly_desc',[races[global.race.species].name]); },
                category: 'military',
                reqs: {},
                trait: ['artifical'],
                condition(){
                    return !global.race['iceage'] || global.underground['hollow']?.count >= 1;
                },
                queue_complete(){ return global.resource[global.race.species].max - global.resource[global.race.species].amount; },
                cost: {
                    Money(r={}){ return global['resource'][global.race.species].amount ? costMultiplier('citizen', r.offset, assemblyCostAdjust(125), 1.01) : 0; },
                    Copper(r={}){ return global.race['deconstructor'] ? 0 : global['resource'][global.race.species].amount >= 5 ? costMultiplier('citizen', r.offset, assemblyCostAdjust(50), 1.01) : 0; },
                    Iron(r={}){ return global.race['deconstructor'] || !global.race['iceage'] ? 0 : global['resource'][global.race.species].amount >= 5 ? costMultiplier('citizen', r.offset, assemblyCostAdjust(50), 1.01) : 0},
                    Aluminium(r={}){ return global.race['deconstructor'] || global.race['iceage'] ? 0 : global['resource'][global.race.species].amount >= 5 ? costMultiplier('citizen', r.offset, assemblyCostAdjust(50), 1.01) : 0; },
                    Nanite(r={}){ return global.race['deconstructor'] ? (global['resource'][global.race.species].amount >= 3 ? costMultiplier('citizen', r.offset, assemblyCostAdjust(500), 1.01) : 0) : 0; },
                },
                effect(){
                    let warn = '';
                    if (global['resource'][global.race.species].max === global['resource'][global.race.species].amount){
                        warn = `<div class="has-text-caution">${loc('city_assembly_effect_warn')}</div>`;
                    }
                    else if (global.race['parasite']){
                        let until = parasiteAssemblyUntil();
                        if (global.race['last_assembled'] && until >= global.stats.days){
                            warn = `<div class="has-text-caution">${loc('city_assembly_effect_parasite',[until + 1 - global.stats.days])}</div>`;
                        }
                        else {
                            warn = `<div class="has-text-success">${loc('city_assembly_effect_parasite_ok')}</div>`;
                        }
                    }
                    return `<div>${loc('city_assembly_effect',[races[global.race.species].name])}</div>${warn}`;
                },
                action(args){
                    if (global.race['parasite'] && (global.race['cataclysm'] || global.race['orbit_decayed'])){
                        if (global.race['last_assembled'] && parasiteAssemblyUntil() >= global.stats.days){
                            return false;
                        }
                    }
                    if (global.race['vax'] && global.race.vax >= 100){
                        return true;
                    }
                    else if (global['resource'][global.race.species].max > global['resource'][global.race.species].amount && payCosts(this)){
                        global['resource'][global.race.species].amount++;
                        global.civic[global.civic.d_job].workers++;
                        global.race['last_assembled'] = global.stats.days;
                        return true;
                    }
                    return false;
                }
            };
            return tKey(action,tName,region);
        }
        case 'nanite_factory':
        {
            let action = {
                id: `${region}-nanite_factory`,
                title(){ return loc('city_nanite_factory'); },
                desc(){ return loc('city_nanite_factory'); },
                category: 'industrial',
                reqs: {},
                trait: ['deconstructor'],
                region: 'city',
                cost: {
                    Money(r={}){ return costMultiplier('nanite_factory', r.offset, 25000, dirt_adjust(1.25)); },
                    Copper(r={}){ return costMultiplier('nanite_factory', r.offset, 1200, dirt_adjust(1.25)); },
                    Steel(r={}){ return costMultiplier('nanite_factory', r.offset, 1000, dirt_adjust(1.25)); }
                },
                effect(){
                    let storage = actions.city.nanite_factory.storage;
                    let val = spatialReasoning(storage.res('Nanite') * storage.multiplier());
                    return `<div>${loc('city_nanite_factory_effect',[global.resource.Nanite.name])}</div><div>${loc('plus_max_resource',[val,global.resource.Nanite.name])}.</div>`;
                },
                special: true,
                action(args){
                    if (payCosts(this)){
                        incrementStruct('nanite_factory','city');
                        if (global.city.nanite_factory.count === 1){
                            global.settings.showIndustry = true;
                            defineIndustry();
                        }
                        return true;
                    }
                    return false;
                },
                struct(){
                    return {
                        d: {
                            count: 1,
                            Lumber: 0, Chrysotile: 0, Stone: 0, Crystal: 0, 
                            Furs: 0, Copper: 0, Iron: 0, Aluminium: 0,
                            Cement: 0, Coal: 0, Oil: 0, Uranium: 0,
                            Steel: 0, Titanium: 0, Alloy: 0, Polymer: 0,
                            Iridium: 0, Helium_3: 0, Water: 0, Deuterium: 0,
                            Neutronium: 0, Adamantite: 0, Bolognium: 0, Orichalcum: 0,
                        },
                        p: ['nanite_factory','city']
                    }
                },
                flair: loc(`city_nanite_factory_flair`)
            };
            return tKey(action,tName,region);
        }
        case 'captive_housing':
        {
            let action = {
                id: `${region}-captive_housing`,
                title(){ return loc('city_captive_housing'); },
                desc(){ return loc('city_captive_housing_desc'); },
                category: 'residential',
                reqs: { unfathomable: 1 },
                trait: ['unfathomable'],
                region: 'city',
                cost: {
                    Money(r={}){ return costMultiplier('captive_housing', r.offset, 40, 1.35); },
                    Lumber(r={}){ return costMultiplier('captive_housing', r.offset, 30, 1.35); },
                    Stone(r={}){ return costMultiplier('captive_housing', r.offset, 18, 1.35); },
                },
                effect(){
                    let desc = ``;
                    if (!global.race['artifical'] && !global.race['detritivore'] && !global.race['carnivore'] && !global.race['soul_eater']){
                        let cattle = global.city.hasOwnProperty('captive_housing') ? global.city.captive_housing.cattle : 0;
                        let cattleCap = global.city.hasOwnProperty('captive_housing') ? global.city.captive_housing.cattleCap : 0;
                        desc += `<div>${loc(`city_captive_housing_cattle`,[Math.floor(cattle),Math.floor(cattleCap)])}</div>`;
                    }

                    let usedCap = 0;
                    if (global.city.hasOwnProperty('surfaceDwellers')){
                        for (let i = 0; i < global.city.surfaceDwellers.length; i++){
                            let r = global.city.surfaceDwellers[i];
                            let mindbreak = global.city.captive_housing[`race${i}`];
                            let jailed = global.city.captive_housing[`jailrace${i}`];
                            usedCap += mindbreak + jailed;
                            desc += `<div>${loc(`city_captive_housing_broken`,[races[r].name,mindbreak])}</div>`;
                            desc += `<div>${loc(`city_captive_housing_untrained`,[races[r].name,jailed])}</div>`;
                        }
                    }

                    let raceCap = global.city.hasOwnProperty('captive_housing') ? global.city.captive_housing.raceCap : 0;
                    desc += `<div>${loc(`city_captive_housing_capacity`,[usedCap,Math.floor(raceCap)])}</div>`;
                    if (global.tech['unfathomable'] && global.tech.unfathomable >= 2){
                        desc += `<div>${loc(`plus_max_resource`,[1,loc('job_torturer')])}</div>`;
                    }
                    return desc;
                },
                action(args){
                    if (payCosts(this)){
                        incrementStruct('captive_housing','city');
                        let houses = hugeAdjust(global.city.captive_housing.count);
                        global.city.captive_housing.raceCap = houses * (global.tech['unfathomable'] && global.tech.unfathomable >= 3 ? 3 : 2);
                        global.city.captive_housing.cattleCap = houses * 5;
                        return true;
                    }
                    return false;
                },
                struct(){
                    return {
                        d: {
                            count: 0, cattle: 0, cattleCatch: 0,
                            race0: 0, jailrace0: 0,
                            race1: 0, jailrace1: 0,
                            race2: 0, jailrace2: 0,
                            raceCap: 0, cattleCap: 0,
                        },
                        p: ['captive_housing','city']
                    };
                },
            };
            return tKey(action,tName,region);
        }
        case 'horseshoe':
        {
            let action = {
                id: `${region}-horseshoe`,
                title(){ return loc(`city_${hoovedRename(true)}`,[hoovedRename(false)]); },
                desc(){ return loc(`city_${hoovedRename(true)}_desc`,[hoovedRename(false)]); },
                category: 'outskirts',
                reqs: { primitive: 3 },
                condition(){
                    return global.race['hooved'] || eventActive('fool',2023);
                },
                inflation: false,
                cost: {
                    Lumber(r={}){
                        let shoes = (global.race['shoecnt'] || 0) + (r.offset || 0);
                        let active = !global.race['kindling_kindred'] && !global.race['smoldering'] && !global.race['iceage']
                            && (!global.resource.Copper.display || shoes <= 12) ? true : false;
                        return active ? Math.round((shoes > 12 ? 25 : 5) * (shoes <= 5 ? 1 : shoes - 4) * (traits.hooved.vars()[0] / 100)) : 0;
                    },
                    Copper(r={}){
                        let shoes = (global.race['shoecnt'] || 0) + (r.offset || 0);
                        let lum = (global.race['kindling_kindred'] || global.race['smoldering'] || global.race['iceage']) ? false : true;
                        let active = (!lum || (lum && shoes > 12 && global.resource.Copper.display))
                            && (!global.resource.Iron.display || shoes <= 75) ? true : false;
                        return active ? Math.round((shoes > 75 ? 20 : 5) * (shoes <= 12 ? 1 : shoes - 11) * (traits.hooved.vars()[0] / 100)) : 0;
                    },
                    Iron(r={}){
                        let shoes = (global.race['shoecnt'] || 0) + (r.offset || 0);
                        return global.resource.Iron.display && shoes > 75 && (!global.resource.Steel.display || shoes <= 150) ? Math.round((shoes <= 150 ? 12 : 28) * shoes * (traits.hooved.vars()[0] / 100)) : 0;
                    },
                    Steel(r={}){
                        let shoes = (global.race['shoecnt'] || 0) + (r.offset || 0);
                        return global.resource.Steel.display && shoes > 150 && (!global.resource.Adamantite.display || shoes <= 500) ? Math.round((shoes <= 500 ? 40 : 100) * shoes * (traits.hooved.vars()[0] / 100)) : 0;
                    },
                    Adamantite(r={}){
                        let shoes = (global.race['shoecnt'] || 0) + (r.offset || 0);
                        return global.resource.Adamantite.display && shoes > 500 && (!global.resource.Orichalcum.display || shoes <= 5000) ? Math.round((shoes <= 5000 ? 5 : 25) * shoes * (traits.hooved.vars()[0] / 100)) : 0;
                    },
                    Orichalcum(r={}){
                        let shoes = (global.race['shoecnt'] || 0) + (r.offset || 0);
                        return global.resource.Orichalcum.display && shoes > 5000 ? Math.round((25 * shoes - 120000) * (traits.hooved.vars()[0] / 100)) : 0;
                    }
                },
                action(args){
                    if (!global.race['hooved'] && eventActive('fool',2023)){
                        return true;
                    }
                    if (global.resource.Horseshoe.display && payCosts(this)){
                        global.resource.Horseshoe.amount++;
                        global.race.shoecnt++;

                        if ((global.race.shoecnt === 5001 && global.resource.Orichalcum.display) ||
                            (global.race.shoecnt === 501 && global.resource.Adamantite.display) ||
                            (global.race.shoecnt === 151 && global.resource.Steel.display) ||
                            (global.race.shoecnt === 76 && global.resource.Iron.display) ||
                            (global.race.shoecnt === 13 && global.resource.Copper.display && global.resource.Lumber.display)){
                            return 0;
                        }
                        return true;
                    }
                    return false;
                }
            };
            return tKey(action,tName,region);
        }
        case 's_alter':   
        {
            let action = {
                id: `${region}-s_alter`,
                title(){ return loc('city_s_alter'); },
                desc(){
                    return global.city.hasOwnProperty('s_alter') && global.city['s_alter'].count >= 1 ? `<div>${loc('city_s_alter')}</div><div class="has-text-special">${loc('city_s_alter_desc')}</div>` : loc('city_s_alter');
                },
                category: 'outskirts',
                reqs: { mining: 1 },
                trait: ['cannibalize'],
                not_trait: ['cataclysm','lone_survivor'],
                inflation: false,
                region: 'city',
                cost: {
                    Stone(r={}){ return ((r.offset || 0) + (global.city.hasOwnProperty('s_alter') ? global.city['s_alter'].count : 0)) >= 1 ? 0 : 100; }
                },
                effect(){
                    let sacrifices = global.civic[global.civic.d_job] ? global.civic[global.civic.d_job].workers : 0;
                    let desc = `<div class="has-text-caution">${loc('city_s_alter_sacrifice',[sacrifices])}</div>`;
                    if (global.city.hasOwnProperty('s_alter') && global.city.s_alter.rage > 0){
                        desc = desc + `<div>${loc('city_s_alter_rage',[traits.cannibalize.vars()[0],timeFormat(global.city.s_alter.rage)])}</div>`;
                    }
                    if (global.city.hasOwnProperty('s_alter') && global.city.s_alter.regen > 0){
                        desc = desc + `<div>${loc('city_s_alter_regen',[traits.cannibalize.vars()[0],timeFormat(global.city.s_alter.regen)])}</div>`;
                    }
                    if (global.city.hasOwnProperty('s_alter') && global.city.s_alter.mind > 0){
                        desc = desc + `<div>${loc('city_s_alter_mind',[traits.cannibalize.vars()[0],timeFormat(global.city.s_alter.mind)])}</div>`;
                    }
                    if (global.city.hasOwnProperty('s_alter') && global.city.s_alter.mine > 0){
                        desc = desc + `<div>${loc('city_s_alter_mine',[traits.cannibalize.vars()[0],timeFormat(global.city.s_alter.mine)])}</div>`;
                    }
                    if (global.city.hasOwnProperty('s_alter') && global.city.s_alter.harvest > 0){
                        let jobType = global.race['evil'] && !global.race['soul_eater'] ? loc('job_reclaimer') : loc('job_lumberjack');
                        desc = desc + `<div>${loc('city_s_alter_harvest',[traits.cannibalize.vars()[0],timeFormat(global.city.s_alter.harvest),jobType])}</div>`;
                    }
                    return desc;
                },
                action(args){
                    if (payCosts(this)){
                        if (global.city['s_alter'].count === 0){
                            incrementStruct('s_alter','city');
                        }
                        else {
                            let sacrifices = global.civic[global.civic.d_job].workers;
                            if (sacrifices > 0){
                                global.resource[global.race.species].amount--;
                                global.civic[global.civic.d_job].workers--;
                                global.stats.sac++;
                                citizenDeath(1);
                                modRes('Food', Math.rand(250,1000), true);
                                let low = 300;
                                let high = 600;
                                if (global.tech['sacrifice']){
                                    switch (global.tech['sacrifice']){
                                        case 1:
                                            low = 600;
                                            high = 1500;
                                            break;
                                        case 2:
                                            low = 1800;
                                            high = 3600;
                                            break;
                                        case 3:
                                            low = 5400;
                                            high = 16200;
                                            break;
                                    }
                                }
                                switch (global.race['kindling_kindred'] || global.race['smoldering'] ? Math.rand(0,4) : Math.rand(0,5)){
                                    case 0:
                                        global.city.s_alter.rage += Math.rand(low,high);
                                        break;
                                    case 1:
                                        global.city.s_alter.mind += Math.rand(low,high);
                                        break;
                                    case 2:
                                        global.city.s_alter.regen += Math.rand(low,high);
                                        break;
                                    case 3:
                                        global.city.s_alter.mine += Math.rand(low,high);
                                        break;
                                    case 4:
                                        global.city.s_alter.harvest += Math.rand(low,high);
                                        break;
                                }
                            }
                        }
                        return true;
                    }
                    return false;
                },
                struct(){
                    return {
                        d: {
                            count: 0,
                            rage: 0,
                            mind: 0,
                            regen: 0,
                            mine: 0,
                            harvest: 0,
                        },
                        p: ['s_alter','city']
                    };
                },
                touchlabel: loc(`tech_dist_sacrifice`)
            };
            return tKey(action,tName,region);
        }
        case 'shrine':
        {
            let action = {
                id: `${region}-shrine`,
                title(){ return loc('city_shrine'); },
                desc(){
                    return global.race['warlord'] ? loc('city_shrine_warlord_desc') : loc('city_shrine_desc');
                },
                category: 'commercial',
                reqs: { theology: 2 },
                trait: ['magnificent'],
                not_trait: ['cataclysm','lone_survivor'],
                region: 'city',
                cost: {
                    Money(r={}){ return costMultiplier('shrine', r.offset, 75, 1.32); },
                    Stone(r={}){ return costMultiplier('shrine', r.offset, 65, 1.32); },
                    Furs(r={}){ return costMultiplier('shrine', r.offset, 10, 1.32); },
                    Copper(r={}){ return costMultiplier('shrine', r.offset, 15, 1.32); }
                },
                effect(){
                    let morale = getShrineBonus('morale');
                    let metal = getShrineBonus('metal');
                    let know = getShrineBonus('know');
                    let tax = getShrineBonus('tax');
    
                    let desc = `<div class="has-text-special">${loc('city_shrine_effect')}</div>`;
                    if (global.city['shrine'] && morale.active){
                        desc = desc + `<div>${loc('city_shrine_morale',[+(morale.add).toFixed(1)])}</div>`;
                    }
                    if (global.city['shrine'] && metal.active){
                        desc = desc + `<div>${loc('city_shrine_metal',[+((metal.mult - 1) * 100).toFixed(2)])}</div>`;
                    }
                    if (global.city['shrine'] && know.active){
                        desc = desc + `<div>${loc('city_shrine_know',[(+(know.add).toFixed(0)).toLocaleString()])}</div>`;
                        desc = desc + `<div>${loc(global.race['warlord'] ? 'city_shrine_warlord' : 'city_shrine_know2',[+((know.mult - 1) * 100).toFixed(1)])}</div>`;
                    }
                    if (global.city['shrine'] && tax.active){
                        desc = desc + `<div>${loc('city_shrine_tax',[+((tax.mult - 1) * 100).toFixed(1)])}</div>`;
                    }
                    return desc;
                },
                knowVal(){
                    let gain = getShrineBonus('know').add;
                    return gain;
                },
                action(args){
                    if (payCosts(this)){
                        incrementStruct('shrine','city');
                        if (global.city.calendar.moon > 0 && global.city.calendar.moon < 7){
                            global.city.shrine.morale++;
                        }
                        else if (global.city.calendar.moon > 7 && global.city.calendar.moon < 14){
                            global.city.shrine.metal++;
                        }
                        else if (global.city.calendar.moon > 14 && global.city.calendar.moon < 21){
                            global.city.shrine.know++;
                        }
                        else if (global.city.calendar.moon > 21){
                            global.city.shrine.tax++;
                        }
                        else {
                            global.city.shrine.cycle++;
                        }
                        return true;
                    }
                    return false;
                },
                struct(){
                    return {
                        d: {
                            count: 0,
                            morale: 0,
                            metal: 0,
                            know: 0,
                            tax: 0,
                            cycle: 0,
                        },
                        p: ['shrine','city']
                    };
                },
            };
            return tKey(action,tName,region);
        }
        case 'meditation':
        {
            let action = {
                id: `${region}-meditation`,
                title(){ return loc('city_meditation'); },
                desc(){ return loc('city_meditation'); },
                category: 'commercial',
                reqs: { primitive: 3 },
                trait: ['calm'],
                not_trait: ['cataclysm','lone_survivor'],
                region: 'city',
                cost: {
                    Money(r={}){ return costMultiplier('meditation', r.offset, 50, 1.2); },
                    Stone(r={}){ return costMultiplier('meditation', r.offset, 25, 1.2); },
                    Furs(r={}){ return costMultiplier('meditation', r.offset, 8, 1.2); }
                },
                effect(){
                    let zen = global.resource.Zen.amount / (global.resource.Zen.amount + 5000);
                    return `<div>${loc(`city_meditation_effect`,[hugeEffect(traits.calm.vars()[0], 0)])}</div><div class="has-text-special">${loc(`city_meditation_effect2`,[2])}</div><div class="has-text-special">${loc(`city_meditation_effect3`,[1])}</div><div>${loc(`city_meditation_effect4`,[`${(zen * 100).toFixed(2)}%`])}</div>`;
                },
                action(args){
                    if (payCosts(this)){
                        incrementStruct('meditation','city');
                        global.resource.Zen.max += hugeAdjust(traits.calm.vars()[0]);
                        return true;
                    }
                    return false;
                },
                struct(){
                    return {
                        d: { count: 0 },
                        p: ['meditation','city']
                    };
                },
            };
            return tKey(action,tName,region);
        }
        case 'banquet':
        {
            let action = {
                id: `${region}-banquet`,
                title(){ return loc('city_banquet'); },
                desc(){ return loc(`city_banquet_desc`); },
                type: 'entertainment',
                category: 'commercial',
                region: 'city',
                reqs: { banquet:1 },
                queue_complete(){ return global.stats.achieve['endless_hunger'] ? global.stats.achieve['endless_hunger'].l - global.city['banquet'].level : 0},
                no_multi: true,
                condition(){
                    return global.stats.achieve['endless_hunger'] && global.stats.achieve['endless_hunger'].l >= 1 ? true : false;
                },
                cost: {
                    Money(r={}){
                        const level = (r.offset ? r.offset : 0) + (global.city['banquet'] ? global.city['banquet'].level : 0);
                        switch (level){
                            case 0:
                                return 45000;
                            case 1:
                                return 180000;
                            case 2:
                                return 2400000;
                            case 3:
                                return 30000000;
                            case 4:
                                return 140000000;
                            default:
                                return 0;
                        }
                    },
                    Food(r={}){
                        const level = (r.offset ? r.offset : 0) + (global.city['banquet'] ? global.city['banquet'].level : 0);
                        return (() => {
                            switch (level){
                                case 0:
                                    return 40000;
                                case 1:
                                    return 124000;
                                case 2:
                                    return 300000;
                                case 3:
                                    return 720000;
                                case 4:
                                    return 1200000;
                                default:
                                    return 0;
                            }
                        })() * (global.race['artifical'] ? 0.25 : 1);
                    },
                    Brick(r={}){ 
                        const level = (r.offset ? r.offset : 0) + (global.city['banquet'] ? global.city['banquet'].level : 0);
                        switch (level){
                            case 0:
                                return 1600;
                            case 1:
                                return 18000;
                            case 2:
                                return 75000;
                            default:
                                return 0;
                        }
                    },
                    Wrought_Iron(r={}){
                        const level = (r.offset ? r.offset : 0) + (global.city['banquet'] ? global.city['banquet'].level : 0);
                        switch (level){
                            case 0:
                                return 0;
                            case 1:
                                return 26000;
                            case 2:
                                return 88000;
                            case 3:
                                return 144000;
                            case 4:
                                return 240000;
                            default:
                                return 0;
                        }
                    },
                    Iridium(r={}){
                        const level = (r.offset ? r.offset : 0) + (global.city['banquet'] ? global.city['banquet'].level : 0);
                        switch (level){
                            case 2:
                                return 50000;
                            case 3:
                                return 270000;
                            case 4:
                                return 700000;
                            default:
                                return 0;
                        }
                    },
                    Aerogel(r={}){
                        const level = (r.offset ? r.offset : 0) + (global.city['banquet'] ? global.city['banquet'].level : 0);
                        if(r.wiki ? r.wiki.truepath : global.race['truepath']){
                            return 0;
                        }
                        switch (level){
                            case 3:
                                return 40000;
                            case 4:
                                return 150000;
                            default:
                                return 0;
                        }
                    },
                    Quantium(r={}){
                        const level = (r.offset ? r.offset : 0) + (global.city['banquet'] ? global.city['banquet'].level : 0);
                        if(r.wiki ? !r.wiki.truepath : !global.race['truepath']){
                            return 0;
                        }
                        switch (level){
                            case 3:
                                return 40000;
                            case 4:
                                return 150000;
                            default:
                                return 0;
                        }
                    },
                    Bolognium(r={}){
                        const level = (r.offset ? r.offset : 0) || (global.city['banquet'] ? global.city['banquet'].level : 0);
                        switch (level){
                            case 4:
                                return 150000;
                            default:
                                return 0;
                        }
                    }
                },
                effect(wiki){
                    let strength = global.city['banquet'] ? global.city['banquet'].strength : 0;
                    let level = (wiki?.count ?? 0) + (global.city['banquet'] ? global.city['banquet'].level : 0);
                    let desc = `<div>Strength: <span class="has-text-caution">${strength}</span></div>`;
                    desc += `<div>${loc(`city_banquet_effect1`, [sizeApproximation(((level >= 5 ? 1.02 : 1.022)**(strength) - 1) * 100)])}</div>`;
                    if(level >= 1){
                        desc += `<div>${loc(`city_banquet_effect2`, [(strength**0.75).toFixed(2)])}</div>`;
                    }
                    if(level >= 2){
                        desc += `<div>${loc(`city_banquet_effect3`, [(strength**0.65).toFixed(2)])}</div>`;
                    }
                    if(level >= 3){
                        desc += `<div>${loc(`city_banquet_effect4`, [(strength**0.65).toFixed(2)])}</div>`;
                    }
                    if(level >= 4){
                        desc += `<div>${loc(`city_banquet_effect5`, [(strength**0.75).toFixed(2)])}</div>`;
                    }
                    return desc;
                },
                powered(){ return 0; },
                action(args){
                    if (global.city['banquet'].level < global.stats.achieve['endless_hunger'].l && payCosts(this)){
                        incrementStruct('banquet','city');
                        global.city['banquet'].level++;
                        if(global.city['banquet'].level === 1){
                            global.city['banquet'].on = 1;
                        }
                        global.city['banquet'].count = 1; //banquet hall can be powered on once at most
                        if (global.race['iceage']){
                            renderUnderground();
                        }
                        else{
                            drawCity();
                        }
                        return true;
                    }
                    return false;
                },
                count(){ return global.city['banquet'].level },
                struct(){
                    return {
                        d: { count: 0, on: 0, strength: 0, level: 0 },
                        p: ['banquet','city']
                    };
                },
                flair: loc('city_banquet_flair')
            };
            return tKey(action,tName,region);
        }
    }
}

export function hugeEffect(v, i=1, e=1){
    return +hugeAdjust(v, e).toFixed(i); //use hugeAdjust if you want an int instead of a string
}

// Return the final Parasite assembly cooldown day.
function parasiteAssemblyUntil(){
    return Math.floor(global.race.last_assembled + traits.parasite.vars()[2]);
}

function genus_condition(r,t){
    t = t || 'evo';
    let f = global.evolution['final'] || 0;
    return ((global.tech[t] && global.tech[t] === r) || (global.evolution['gselect'])) && f < 100;
}

const raceList = [
    'human','orc','elven',
    'troll','ogre','cyclops',
    'kobold','goblin','gnome',
    'cath','wolven','vulpine',
    'centaur','rhinotaur','capybara',
    //'bearkin','porkenari','hedgeoken',
    'tortoisan','gecko','slitheryn',
    'arraak','pterodacti','dracnid',
    'sporgar','shroomi','moldling',
    'mantis','scorpid','antid',
    'entish','cacti','pinguicula',
    'sharkin','octigoran',
    'dryad','satyr',
    'phoenix','salamander',
    'yeti','wendigo',
    'tuskin','kamel',
    'imp','balorg',
    'seraph','unicorn',
    'synth','nano',
    'ghast','shoggoth',
    'dwarf','raccoon','lichen','wyvern','beholder','djinn','narwhal','bombardier','nephilim',
    'raptor','rexicus','mammuth',
    'custom','hybrid'
];
raceList.forEach(function(race){
    if (!['custom','hybrid'].includes(race) || (race === 'custom' && global.custom.hasOwnProperty('race0')) || (race === 'hybrid' && global.custom.hasOwnProperty('race1')) ){
        if (race === 'hybrid' && global.custom.race1.genus !== 'hybrid'){
            global.custom.race1.hybrid = [global.custom.race1.genus, global.custom.race1.genus === 'humanoid' ? 'small' : 'humanoid'];
            global.custom.race1.genus = 'hybrid';
        }
        else if (race === 'custom' && global.custom.race0.genus === 'hybrid'){ global.custom.race0.genus = 'humanoid'; }
        actions.evolution[race] = {
            id: `evolution-${race}`,
            title(){ return races[race].name; },
            desc(){ return `${loc("evo_evolve")} ${races[race].name}`; },
            reqs: { evo: 7 },
            grant: ['evo',8],
            condition(){
                let typeList = global.stats.achieve['godslayer'] && races[race].type === 'hybrid' ? races[race].hybrid : [races[race].type];
                let typeCheck = false;
                typeList.forEach(function(t){
                    if (global.tech[`evo_${t}`] >= 2){ typeCheck = true; }
                });
                 
                return (global.race.seeded 
                    || (global.stats.achieve['mass_extinction'] && global.stats.achieve['mass_extinction'].l >= 1) 
                    || (global.stats.achieve[`extinct_${race}`] && global.stats.achieve[`extinct_${race}`].l >= 1))
                    && typeCheck 
                    && global.evolution.final === 100 && !global.race['evoFinalMenu']; 
            },
            cost: {
                RNA(){ return 320; },
                DNA(){ return 320; }
            },
            race: true,
            effect(){
                let raceDesc = typeof races[race].desc === 'string' ? races[race].desc : races[race].desc();
                return `${raceDesc} ${loc(`evo_complete`)}`;
            },
            action(args){
                if (global.race['warlord'] && ['custom','hybrid','nano'].includes(race)){ return false; }
                if (payCosts(this)){
                    if (['synth','custom'].includes(race)){
                        return evoExtraState(race);
                    }
                    else {
                        global.race.species = race;
                        sentience();
                    };
                }
                return false;
            },
            queue_complete(){ return global.tech['evo'] && global.tech.evo === 7 ? 1 : 0; },
            emblem(){ return format_emblem(`extinct_${race}`); }
        }
    }
});

if (Object.keys(global.stats.synth).length > 1){
    let synthList = deepClone(raceList.filter(r => !['nano','synth'].includes(r)));
    synthList.forEach(race => actions.evolution[`s-${race}`] = {
        id: `evolution-s-${race}`,
        title(){ return races[race].name; },
        desc(){ return `${loc("evo_imitate")} ${races[race].name}`; },
        reqs: { evo: 8 },
        grant: ['evo',9],
        condition(){
            if ((race === 'custom' && !global.custom.hasOwnProperty('race0')) || (race === 'hybrid' && !global.custom.hasOwnProperty('race1'))){
                return false;
            }
            return (global.stats.synth[race] || global['beta']) && global.race['evoFinalMenu'];
        },
        cost: {},
        wiki: false,
        race: true,
        effect(){ return loc(`evo_imitate_race`,[races[race].name]); },
        action(args){
            if (global.stats.synth[race] || global['beta']){
                global.race.species = global.race['evoFinalMenu'];
                global.race['srace'] = race;
                sentience();
            }
            return false;
        },
        queue_complete(){ return global.tech['evo'] && global.tech.evo === 8 ? 1 : 0; }
    });
}
            
const challengeList = {
    'plasmid': 'no_plasmid',
    'mastery': 'weak_mastery',
    'trade': 'no_trade',
    'craft': 'no_craft',
    'crispr': 'no_crispr',
    'nerfed': 'nerfed',
    'badgenes': 'badgenes',
};
Object.keys(challengeList).forEach(challenge => actions.evolution[challenge] = {
    id: `evolution-${challenge}`,
    title(){ return loc(`evo_challenge_${challenge}`); },
    desc(){ return loc(`evo_challenge_${challenge}`); },
    condition(){ return global.evolution.hasOwnProperty(challenge); },
    cost: {
        DNA(){ return 10; }
    },
    challenge: true,
    effect(){ return challengeEffect(challenge); },
    action(args){
        if (payCosts(this)){
            if (global.race[challengeList[challenge]]){
                delete global.race[challengeList[challenge]];
                $(`#${this.id}`).removeClass('hl');
                if (global.race['truepath'] || global.race['lone_survivor']){
                    delete global.race['nerfed'];
                    delete global.race['badgenes'];
                }
                ['junker','cataclysm','banana','truepath','lone_survivor','fasting','warlord','iceage'].forEach(function(s){
                    delete global.race[s];
                    $(`#evolution-${s}`).removeClass('hl');
                });
            }
            else {
                global.race[challengeList[challenge]] = 1;
                $(`#${this.id}`).addClass('hl');
            }
            setChallengeScreen();
            challengeIcon();
        }
        return false;
    },
    highlight(){ return global.race[challengeList[challenge]] ? true : false; },
    queue_complete(){ return 0; }
});

const advancedChallengeList = {
    'joyless': {t: 'c', e: 'joyless' },
    'steelen': {t: 'c', e: 'steelen' },
    'decay': {t: 'c', e: 'dissipated' },
    'emfield': {t: 'c', e: 'technophobe' },
    'inflation': {t: 'c', e: 'wheelbarrow' },
    'sludge': {t: 'c', e: 'extinct_sludge' },
    'ultra_sludge': {t: 'c', e: 'extinct_ultra_sludge' },
    'orbit_decay': {t: 'c', e: 'lamentis' },
    //'nonstandard': {t: 'c', e: 'anathema' },
    'gravity_well': {t: 'c', e: 'escape_velocity' },
    'witch_hunter': {t: 'c', e: 'soul_sponge' },
    //'storage_wars': {t: 'c', e: '???' },
    'simulation': {t: 'c', e: 'thereisnospoon' },
    'junker': {t: 's', e: 'extinct_junker' },
    'cataclysm': {t: 's', e: 'iron_will' },
    'banana': {t: 's', e: 'banana' },
    'truepath': {t: 's', e: 'pathfinder' },
    'lone_survivor': {t: 's', e: 'adam_eve' },
    'fasting': {t: 's', e: 'endless_hunger' },
    'warlord': {t: 's', e: 'what_is_best' },
    'iceage': {t: 's', e: 'back_on_track' }
};
Object.keys(advancedChallengeList).forEach(challenge => actions.evolution[challenge] = {
    id: `evolution-${challenge}`,
    title(){ return loc(`evo_challenge_${challenge}`); },
    desc(){
        let desc = '';
        if (global.race.universe === 'micro'){
            desc = desc + `<div class="has-text-danger">${loc('evo_challenge_micro_warn')}</div>`;
        }
        desc = desc + `<div>${loc(`evo_challenge_${challenge}_desc`)}</div>`;
        if (['sludge','junker','ultra_sludge'].includes(challenge)){
            desc = desc + `<div class="has-text-danger">${loc('evo_start')}</div>`;
        }
        return desc;
    },
    condition(){ return global.evolution.hasOwnProperty(challenge); },
    cost: {
        DNA(){ return advancedChallengeList[challenge].t === 'c' ? 25 : 50; }
    },
    challenge: true,
    effect(){ return challengeEffect(challenge); },
    action(args){
        if (payCosts(this)){
            if (advancedChallengeList[challenge].t === 'c'){
                setChallenge(challenge);
            }
            else {
                setScenario(challenge);
            }
        }
        return false;
    },
    emblem(){ return format_emblem(advancedChallengeList[challenge].e); },
    highlight(){ return global.race[challenge] ? true : false; },
    queue_complete(){ return 0; }
});

actions.evolution['bunker'] = {
    id: 'evolution-bunker',
    title(){ return loc('evo_bunker'); },
    desc(){ return `<div>${loc('evo_bunker')}</div><div class="has-text-special">${loc('evo_challenge')}</div>`; },
    reqs: { evo: 6 },
    grant: ['evo_challenge',1],
    condition(){ return global.genes['challenge'] && global.evolution['final'] === 100 && !global.race['evoFinalMenu']; },
    cost: {
        DNA(){ return 10; }
    },
    effect: loc('evo_bunker_effect'),
    action(args){
        if (payCosts(this)){
            return true;
        }
        return false;
    },
    queue_complete(){ return global.tech['evo_challenge'] ? 0 : 1; },
    flair: loc('evo_bunker_flair')
};

export function drawEvolution(){
    if (!global.settings.tabLoad && global.settings.civTabs !== 0){
        return;
    }
    if (global.race.universe === 'bigbang' || (global.race.seeded && !global.race['chose'])){
        return;
    }
    if (global.tech['evo_challenge']){
        let list = $(`#evolution .evolving`).nextAll();
        Object.values(list).forEach(function(elm){
            clearElement($(elm),true);
        });
        clearElement($(`#evolution .evolving`),true);
    }

    Object.keys(actions.evolution).forEach(function (evo) {
        if (!actions.evolution[evo]['challenge']){
            removeAction(actions.evolution[evo].id);

            var isMet = true;
            if (actions.evolution[evo].hasOwnProperty('reqs')){
                Object.keys(actions.evolution[evo].reqs).forEach(function (req){
                    if (!global.tech[req] || global.tech[req] < actions.evolution[evo].reqs[req]){
                        isMet = false;
                    }
                });
            }

            if (isMet){
                addAction('evolution', evo);
            }
        }
    });

    if (!global.race['evoFinalMenu']){
        if (global.tech['evo'] && global.tech.evo >= 2){
            evoProgress();
        }
        if (global.tech['evo_challenge']){
            setChallengeScreen();
        }
    }
}

function challengeEffect(c){
    switch (c){
        case 'nerfed':
            let nVal = global.race.universe === 'antimatter' ? [`20%`,`50%`,`50%`,`33%`] : [`50%`,`20%`,`50%`,`33%`];
            return loc(`evo_challenge_${c}_effect`,nVal);
        case 'badgenes':
            return loc(`evo_challenge_${c}_effect`,[1,2]);
        case 'orbit_decay':
        {
            if (calc_mastery() >= 100){
                return `<div>${loc('evo_challenge_orbit_decay_effect',[5000])}</div><div class="has-text-caution">${loc('evo_challenge_scenario_failwarn')}</div>`;
            }
            else {
                return `<div>${loc('evo_challenge_orbit_decay_effect',[5000])}</div><div class="has-text-caution">${loc('evo_challenge_scenario_failwarn')}</div><div class="has-text-danger">${loc('evo_challenge_scenario_warn')}</div>`;
            }
        }
        case 'junker':
        {
            return global.city.biome === 'hellscape' && global.race.universe !== 'evil' ? `<div>${loc('evo_challenge_junker_effect')}</div><div class="has-text-special">${loc('evo_warn_unwise')}</div>` : loc('evo_challenge_junker_effect');
        }
        case 'cataclysm':
        {
            if (calc_mastery() >= 50){
                return `<div>${loc('evo_challenge_cataclysm_effect')}</div><div class="has-text-caution">${loc('evo_challenge_cataclysm_warn')}</div>`;
            }
            else {
                return `<div>${loc('evo_challenge_cataclysm_effect')}</div><div class="has-text-danger">${loc('evo_challenge_scenario_warn')}</div>`;
            }   
        }
        case 'gravity_well':
        {
            let addedFlag = !global.race.hasOwnProperty('gravity_well');
            if (addedFlag){ global.race['gravity_well'] = 1; }

            // Check storage based on current challenge genes
            // Could be pessimistic: trait-related adjustments are unknown in protoplasm stage
            let crates = 36*40;         // 36 freight yards   (max with no CRISPR is usually 46)
            let containers = 36*40;     // 36 container ports (max with no CRISPR is usually 45)
            if (global.stats.achieve['pathfinder'] && global.stats.achieve.pathfinder.l >= 1){
                crates *= 1.5;
                if (global.stats.achieve.pathfinder.l >= 2){
                    containers *= 1.5;
                }
            }
            // 10 wharves (can build up to 13 even with no CRISPR)
            crates += 10*20;
            containers += 10*20;

            // max crate tech = 4
            if (global.tech['container']) {
                let real_tech = global.tech['container'];
                global.tech['container'] = 4;
                crates *= crateValue();
                global.tech['container'] = real_tech;
            }
            else {
                global.tech['container'] = 4;
                crates *= crateValue();
                delete global.tech['container'];
            }

            // max container tech = 3
            if (global.tech['steel_container']) {
                let real_tech = global.tech['steel_container'];
                global.tech['steel_container'] = 3;
                containers *= containerValue();
                global.tech['steel_container'] = real_tech;
            }
            else {
                global.tech['steel_container'] = 3;
                containers *= containerValue();
                delete global.tech['steel_container'];
            }

            let warehouses = 40; // no spatial reasoning required for 43 warehouses
            let coeff = 50;      // roughly same as all pre-space warehouses tech + 26 supercolliders

            let cement_name = global.race['flier'] ? 'Stone' : 'Cement';
            let max_cement = crates + containers + storageMultipler(warehouses * coeff * actions.city.shed.storage.res(cement_name));
            let num_fuel_depot = 0; // max with no CRISPR is usually 20 fuel depots
            let offset = global.city?.oil_depot?.count ?? 0;
            while (num_fuel_depot < 1000){
                let costs = adjustCosts(actions.city.oil_depot, { offset: num_fuel_depot - offset });
                let cement_cost = costs.Cement(num_fuel_depot - offset);
                if (!Number.isFinite(cement_cost) || cement_cost <= 0 || cement_cost > max_cement){ break; }
                num_fuel_depot++;
            }

            let max_derrick = max_cement + storageMultipler(warehouses * coeff * actions.city.shed.storage.res('Steel'));
            let num_oil_derrick = 0; // max with no CRISPR is usually 16 oil derricks
            offset = global.city?.oil_well?.count ?? 0;
            while (num_oil_derrick < 1000){
                let costs = adjustCosts(actions.city.oil_well, { offset: num_oil_derrick - offset });
                let cement_cost = costs.Cement(num_oil_derrick - offset);
                let steel_cost = costs['Steel'](num_oil_derrick - offset);
                if (!Number.isFinite(cement_cost) || !Number.isFinite(steel_cost) || cement_cost + steel_cost <= 0 || cement_cost + steel_cost > max_derrick){ break; }
                num_oil_derrick++;
            }

            let num_propellant_depot = 0; // with low dark energy it may be impossible to build even 1 propellant depot
            let unified = global.race['unified'] ? 1.5 : 1;
            let max_oil = spatialReasoning(1000*unified*num_fuel_depot + 500*num_oil_derrick + 1250*unified*num_propellant_depot);
            offset = global.space?.propellant_depot?.count ?? 0;
            while (num_propellant_depot < 1000){
                let costs = adjustCosts(actions.space.spc_home.propellant_depot, { offset: num_propellant_depot - offset });
                let oil_cost = costs['Oil'](num_propellant_depot - offset);
                if (!Number.isFinite(oil_cost) || oil_cost <= 0 || oil_cost > max_oil){ break; }
                num_propellant_depot++;
                max_oil = spatialReasoning(1000*unified*num_fuel_depot + 500*num_oil_derrick + 1250*unified*num_propellant_depot);
            }

            let costs = adjustCosts(actions.space.spc_moon.moon_mission);
            let oil_cost = costs['Oil']();
            let show_warning = max_oil < oil_cost;

            if (addedFlag){ delete global.race['gravity_well']; }
            if (show_warning){
                return `<div>${loc('evo_challenge_gravity_well_effect')}</div><div class="has-text-danger">${loc('evo_challenge_gravity_well_warn')}</div>`;
            }
            break;
        }
        case 'warlord':
        {
            if (global.prestige.Artifact === 0){
                return `<div>${loc('evo_challenge_warlord_effect')}</div><div class="has-text-danger">${loc('evo_challenge_warlord_warn',[1,loc(`resource_Artifact_name`)])}</div>`;
            }
            break;
        }
    }
    return loc(`evo_challenge_${c}_effect`);
}

export function templeEffect(){
    let desc;
    if (global.race.universe === 'antimatter' || global.race['no_plasmid']){
        let faith = faithBonus(100); // 1 temple portion of faith, multiplied by 100 for a percentage display

        faith = +(faith).toFixed(3);
        desc = `<div>${loc('city_temple_effect1',[faith])}</div>`;
        if (global.race.universe === 'antimatter'){
            let temple = 6;
            if (global.genes['ancients'] && global.genes['ancients'] >= 2 && global.civic.priest.display){
                let priest = global.genes['ancients'] >= 5 ? 0.12 : (global.genes['ancients'] >= 3 ? 0.1 : 0.08);
                if (global.race['high_pop']){
                    priest = highPopAdjust(priest);
                }
                temple += priest * workerScale(global.civic.priest.workers,'priest');
            }
            desc += `<div>${loc('city_temple_effect5',[temple.toFixed(2)])}</div>`;
        }
    }
    else {
        let plasmid = templePlasmidBonus(100); // 1 temple portion of plasmids bonus, multiplied by 100 for a percentage display

        plasmid = +(plasmid).toFixed(3);
        desc = `<div>${loc('city_temple_effect2',[plasmid])}</div>`;
    }
    if (global.tech['fanaticism'] && global.tech['fanaticism'] >= 3){
        desc = desc + `<div>${loc('city_temple_effect3', [1])}</div>`;
    }
    if (global.tech['anthropology'] && global.tech['anthropology'] >= 4){
        desc = desc + `<div>${global.race['truepath'] ? loc('city_temple_effect_tp',[hugeEffect(2),hugeEffect(25)]) : loc('city_temple_effect4', [hugeEffect(2.5, 2)])}</div>`;
    }
    return desc;
}

export function casino_vault(){
    let vault = global.tech['gambling'] >= 3 ? 60000 : 40000;
    if (global.tech['gambling'] >= 5){
        vault += global.tech['gambling'] >= 6 ? 240000 : 60000;
    }
    if (global.race['gambler']){
        vault *= 1 + (geneVars('gambler')[0] * global.race['gambler'] / 100);
    }
    if (global.tech['world_control']){
        vault *= 1.25;
    }
    if (global.race['truepath']){
        vault *= 1.5;
    }
    if (global.tech['stock_exchange'] && global.tech['gambling'] >= 4){
        vault *= 1 + (global.tech['stock_exchange'] * 0.05);
    }
    if (global.race['inflation']){
        vault *= 1 + (global.race.inflation / 100);
    }
    if (global.tech['isolation']){
        vault *= 5.5;
    }
    if (global.race['warlord']){
        let absorb = global.race?.absorbed?.length || 1;
        vault *= 1 + (absorb / 10);
        if (global.portal['hell_casino'] && global.portal.hell_casino.rank > 1){
            let rank = global.portal.hell_casino.rank - 1;
            vault *= 1 + rank * 0.1;
        }
    }
    return vault;
}

export function casinoEarn(){
    let cash = Math.log2(1 + hugeAdjust(global.resource[global.race.species].amount)) * 2.5;
    if (global.race['gambler']){
        cash *= 1 + (geneVars('gambler')[0] * global.race['gambler'] / 100);
    }
    if (global.tech['gambling'] && global.tech['gambling'] >= 2){
        cash *= global.tech.gambling >= 5 ? 2 : 1.5;
        if (global.tech['stock_exchange'] && global.tech['gambling'] >= 4){
            cash *= 1 + (global.tech['stock_exchange'] * 0.01);
        }
    }
    if (global.civic.govern.type === 'corpocracy'){
        cash *= 1 + (govEffect.corpocracy()[0] / 100);
    }
    if (global.civic.govern.type === 'socialist'){
        cash *= 1 - (govEffect.socialist()[3] / 100);
    }
    if (global.race['inflation']){
        cash *= 1 + (global.race.inflation / 1250);
    }
    if (global.tech['isolation']){
        cash *= 1.25;
        if (global.tech['iso_gambling']){
            cash *= 1 + (workerScale(global.civic.banker.workers,'banker') * 0.05)
        }
    }
    if (global.race['warlord'] && global.race['befuddle']){
        cash *= 1 + (traits.befuddle.vars()[0] / 100);
    }
    cash *= production('psychic_cash');
    let racVal = govActive('racketeer', 1);
    if (racVal){
        cash *= 1 + (racVal / 100);
    }
    if (global.race['wish'] && global.race['wishStats'] && global.race.wishStats.casino){
        cash *= 1.35;
    }
    if (global.race['warlord'] && global.portal['hell_casino'] && global.portal.hell_casino.rank > 1){
        let rank = global.portal.hell_casino.rank - 1;
        cash *= 1 + rank * 0.36;
    }
    cash = hugeAdjust(cash);
    return cash;
}

export function casinoEffect(){
    let money = spatialReasoning(casino_vault());

    let joy = (global.tech['theatre'] && !global.race['joyless'] && !global.race['iceage']) ? `<div>${loc('plus_max_resource',[jobScale(global.race['warlord'] ? 3 : 1),loc(`job_entertainer`)])}</div>` : '';
    let banker = global.race['orbit_decayed'] || global.tech['isolation'] || global.race['warlord'] ? `<div>${loc('plus_max_resource',[jobScale(1),loc('banker_name')])}</div>` : '';
    let desc = `<div>${loc('plus_max_resource',[`\$${money.toLocaleString()}`,loc('resource_Money_name')])}</div>${joy}${banker}<div>${loc('city_max_morale',[hugeEffect(1)])}</div>`;
    let cash = +(casinoEarn()).toFixed(2);
    desc = desc + `<div>${loc('tech_casino_effect2',[cash])}</div>`;
    return desc;
}

function evolveCosts(molecule,base,mult,offset){
    let count = (global.evolution.hasOwnProperty(molecule) ? global.evolution[molecule].count : 0) + (offset || 0);
    return count * mult + base;
}

function setChallenge(challenge){
    if (global.race[challenge]){
        delete global.race[challenge];
        $(`#evolution-${challenge}`).removeClass('hl');
        if (challenge === 'sludge'){
            Object.keys(races).forEach(function(r){
                if (r !== 'junker' && r !== 'sludge' && r !== 'ultra_sludge'){
                    $(`#evolution-${r}`).removeClass('is-hidden');
                }
            });
        }
    }
    else {
        global.race[challenge] = 1;
        $(`#evolution-${challenge}`).addClass('hl');
        if (challenge === 'sludge' || challenge === 'ultra_sludge'){
            Object.keys(races).forEach(function(r){
                if (r !== 'junker' && r !== 'sludge' && r !== 'ultra_sludge'){
                    $(`#evolution-${r}`).addClass('is-hidden');
                }
            });
            if (global.race['junker']){
                delete global.race['junker'];
            }
            if (challenge !== 'sludge'){
                delete global.race['sludge'];
            }
            if (challenge !== 'ultra_sludge'){
                delete global.race['ultra_sludge'];
            }
        }
        if (challenge === 'orbit_decay'){
            delete global.race['cataclysm'];
            delete global.race['warlord'];
            delete global.race['iceage'];
            if (global.race['lone_survivor']){
                delete global.race['lone_survivor'];
                ['nerfed','badgenes'].forEach(function(gene){
                    delete global.race[challengeList[gene]];
                });
            }
        }
    }
    setChallengeScreen();
    challengeIcon();
}

function setScenario(scenario){
    if (!global.race['sludge']){
        Object.keys(races).forEach(function(r){
            if (r !== 'junker' && r !== 'sludge' && r !== 'ultra_sludge'){
                $(`#evolution-${r}`).removeClass('is-hidden');
            }
        });
    }
    if (global.race[scenario]){
        delete global.race[scenario];
        $(`#evolution-${scenario}`).removeClass('hl');
        ['nerfed','badgenes'].forEach(function(gene){
            delete global.race[challengeList[gene]];
        });
    }
    else {
        ['junker','cataclysm','banana','truepath','lone_survivor','fasting','warlord','iceage'].forEach(function(s){
            delete global.race[s];
            $(`#evolution-${s}`).removeClass('hl');
        });
        global.race[scenario] = 1;
        $(`#evolution-${scenario}`).addClass('hl');

        if (scenario === 'junker'){
            Object.keys(races).forEach(function(r){
                if (r !== 'junker' && r !== 'sludge' && r !== 'ultra_sludge'){
                    $(`#evolution-${r}`).addClass('is-hidden');
                }
            });
            if (global.race['sludge']){
                delete global.race['sludge'];
            }
            if (global.race['ultra_sludge']){
                delete global.race['ultra_sludge'];
            }
        }

        if (scenario === 'cataclysm' || scenario === 'lone_survivor' || scenario === 'warlord' || scenario === 'iceage'){
            delete global.race['orbit_decay'];
        }

        if (scenario === 'truepath' || scenario === 'lone_survivor'){
            global.race['nerfed'] = 1;
            ['crispr','plasmid','mastery'].forEach(function(gene){
                delete global.race[challengeList[gene]];
            });
        }
        else {
            ['nerfed','badgenes'].forEach(function(gene){
                delete global.race[challengeList[gene]];
            });

            if (global.race.universe === 'antimatter'){
                global.race['weak_mastery'] = 1;
                if (!$(`#evolution-mastery`).hasClass('hl')){
                    $(`#evolution-mastery`).addClass('hl');
                }
            }
            else {
                global.race['no_plasmid'] = 1;
                if (!$(`#evolution-plasmid`).hasClass('hl')){
                    $(`#evolution-plasmid`).addClass('hl');
                }
            }
        }

        let genes = scenario === 'truepath' || scenario === 'lone_survivor' ? ['badgenes','trade','craft'] : ['crispr','trade','craft'];
        for (let i=0; i<genes.length; i++){
            global.race[challengeList[genes[i]]] = 1;
            if (!$(`#evolution-${genes[i]}`).hasClass('hl')){
                $(`#evolution-${genes[i]}`).addClass('hl');
            }
        }
    }
    setChallengeScreen();
    challengeIcon();
}

export function BHStorageMulti(val){
    if (global.stats.achieve['blackhole']){
        val *= 1 + global.stats.achieve.blackhole.l * 0.05;
    }
    return Math.round(val);
}

export function storageMultipler(scale = 1, wiki = false){
    let multiplier = ((global.tech['storage'] ?? 1) - 1) * 1.25 + 1;
    if (global.tech['storage'] >= 3){
        multiplier *= global.tech['storage'] >= 4 ? 3 : 1.5;
    }
    if (global.race['pack_rat']){
        multiplier *= 1 + (traits.pack_rat.vars()[1] / 100);
    }
    let fathom = fathomCheck('kobold');
    if (fathom > 0){
        multiplier *= 1 + (traits.pack_rat.vars(1)[1] / 100 * fathom);
    }
    if (global.tech['storage'] >= 6){
        multiplier *= 1 + (global.tech['supercollider'] / 20);
    }
    if (global.tech['tp_depot']){
        multiplier *= 1 + (global.tech['tp_depot'] / 20);
    }
    if (global.tech['shelving'] && global.tech.shelving >= 3){
        multiplier *= 1.5;
    }
    if (global.stats.achieve['blackhole']){
        multiplier *= 1 + global.stats.achieve.blackhole.l * 0.05;
    }
    multiplier *= global.tech['world_control'] ? 3 : 1;
    if (global.race['ascended']){
        multiplier *= 1.1;
    }
    if (global.blood['hoarder']){
        multiplier *= 1 + (global.blood['hoarder'] / 100);
    }
    if (global.underground['storage_space_perk']){
        multiplier *= 1 + (0.08 * global.underground['storage_space_perk'].count);
    }
    if (global.tech['storage'] >= 7 && global.interstellar['cargo_yard']){
        multiplier *= 1 + hugeAdjust((global.interstellar['cargo_yard'].count * get_qlevel(wiki)) / 100);
    }
    return multiplier * scale;
}

export function checkCityRequirements(action){
    if (action === 'lumber' && (global.race['kindling_kindred'] || global.race['smoldering'])){
        return false;
    }
    else if (action === 'stone' && (global.race['kindling_kindred'] || global.race['smoldering'])){
        return true;
    }
    else {
        return checkRequirements(actions, 'city', action);
    }
}

function checkTechPath(tech){
    let path = 'standard';
    if (global.race['iceage']){
        path = 'iceage';
    }
    else if (global.race['truepath']){
        path = 'truepath';
    }
    if ((!techPath[path].includes(techEra(actions.tech[tech])) && !actions.tech[tech].hasOwnProperty('path')) || (actions.tech[tech].hasOwnProperty('path') && !actions.tech[tech].path.includes(path))){
        return false;
    }
    return true;
}

export function skipRequirement(req,rank){
    if (global.race['flier'] && req === 'cement'){
        return true;
    }
    return false;
}

export function checkTechRequirements(tech,predList){
    let isMet = true; let precog = false;

    let failChecks = {};
    let reqs = actionReqs(actions.tech[tech]);
    Object.keys(reqs).forEach(function (req){
        if (skipRequirement(req, global.tech[req] || 0)){ return; }
        if (!global.tech[req] || global.tech[req] < reqs[req]){
            isMet = false;
            failChecks[req] = reqs[req];
        }
    });
    if (predList && typeof predList === 'object' && global.genes.hasOwnProperty('queue') && global.genes.queue >= 3){
        precog = true;
        global.r_queue.queue.forEach(function(q){
            if (checkTechRequirements(q.type,false)){
                predList[actions[q.action][q.type].grant[0]] = { v: actions[q.action][q.type].grant[1], a: q.type };
            }
        });
        Object.keys(failChecks).forEach(function (req){
            let cTech = global.tech[req] || 0;
            if (skipRequirement(req, global.tech[req] || 0)){ return; }
            if (!predList[req] || predList[req].v < reqs[req] || predList[req].v > cTech + 1){
                precog = false;
            }
        });
    }
    if ((isMet || precog) && (!global.tech[actions.tech[tech].grant[0]] || global.tech[actions.tech[tech].grant[0]] < actions.tech[tech].grant[1])){
        return isMet ? 'ok' : 'precog';
    }
    return false;
}

export function checkTechQualifications(c_action,type){
    if (c_action['condition'] && !c_action.condition()){
        return false;
    }
    if (c_action['not_trait']){
        for (let i=0; i<c_action.not_trait.length; i++){
            if (global.race[c_action.not_trait[i]]){
                return false;
            }
        }
    }
    if (c_action['trait']){
        for (let i=0; i<c_action.trait.length; i++){
            if (!global.race[c_action.trait[i]]){
                return false;
            }
        }
    }
    if (c_action['not_gene']){
        for (let i=0; i<c_action.not_gene.length; i++){
            if (global.genes[c_action.not_gene[i]]){
                return false;
            }
        }
    }
    if (c_action['gene']){
        for (let i=0; i<c_action.gene.length; i++){
            if (!global.genes[c_action.gene[i]]){
                return false;
            }
        }
    }
    if (c_action['not_tech']){
        for (let i=0; i<c_action.not_tech.length; i++){
            if (global.tech[c_action.not_tech[i]]){
                return false;
            }
        }
    }
    return true;
}

function checkOldTech(tech){
    let tch = actions.tech[tech].grant[0];
    if (global.tech[tch] && global.tech[tch] >= actions.tech[tech].grant[1]){
        switch (tech) {
            case 'fanaticism':
                return Boolean(global.tech['fanaticism']);
            case 'anthropology':
                return Boolean(global.tech['anthropology']);
            case 'deify':
                return Boolean(global.tech['ancient_deify']);
            case 'study':
                return Boolean(global.tech['ancient_study']);
            case 'isolation_protocol':
                return Boolean(global.tech['isolation']);
            case 'focus_cure':
                return Boolean(global.tech['focus_cure']);
            case 'vax_strat1':
                return Boolean(global.tech['vax_p']);
            case 'vax_strat2':
                return Boolean(global.tech['vax_f']);
            case 'vax_strat3':
                return Boolean(global.tech['vax_s']);
            case 'vax_strat4':
                return Boolean(global.tech['vax_c']);
            default:
                return true;
        }
    }
    return false;
}

export function checkPowerRequirements(c_action){
    let isMet = true;
    if (c_action['power_reqs']){
        Object.keys(c_action.power_reqs).forEach(function (req){
            if (!global.tech[req] || global.tech[req] < c_action.power_reqs[req]){
                isMet = false;
            }
        });
    }
    return isMet;
}

function registerTech(action){
    let tech = actions.tech[action].grant[0];
    if (!global.tech[tech]){
        global.tech[tech] = 0;
    }
    addAction('tech',action);
}

export function gainTech(action){
    let tech = actions.tech[action].grant[0];
    global.tech[tech] = actions.tech[action].grant[1];
    drawCity();
    drawTech();
    renderSpace();
    renderFortress();
    renderTauCeti();
    renderEdenic();
    renderUnderground();
    renderSurface();
}

export var cLabels = global.settings['cLabels'];
export function drawCity(){
    if (!global.settings.tabLoad && (global.settings.civTabs !== 1 || global.settings.spaceTabs !== 0)){
        return;
    }
    if (!global.settings.showCity){
        return;
    }
    let city_buildings = {};
    Object.keys(actions.city).forEach(function (city_name) {
        removeAction(actions.city[city_name].id);
        if(!checkCityRequirements(city_name))
            return;

        let action = actions.city[city_name];
        let category = 'category' in action ? action.category : 'utility';

        if(!(category in city_buildings)) {
            city_buildings[category] = [];
        }

        if (global.settings['cLabels']){
            city_buildings[category].push(city_name);
        }
        else {
            addAction('city', city_name);
        }
    });

    let city_categories =  [
        'outskirts',
        'residential',
        'commercial',
        'science',
        'military',
        'trade',
        'industrial',
        'utility'
    ];

    city_categories.forEach(function(category){
        clearElement($(`#city-dist-${category}`),true);
        if (global.settings['cLabels']){
            if(!(category in city_buildings))
                return;

            $(`<div id="city-dist-${category}" class="city"></div>`)
                .appendTo('#city')
                .append(`<div><h3 class="name has-text-warning">${loc(`city_dist_${category}`)}</h3></div>`);

            city_buildings[category].forEach(function(city_name) {
                addAction('city', city_name);
            });

            popover(`dist-${category}`, function(){
                return loc(`city_dist_${category}_desc`);
            },
            {
                elm: `#city-dist-${category} h3`,
                classes: `has-background-light has-text-dark`
            });
        }
    });

    cLabels = global.settings['cLabels'];
}

export function drawTech(){
    if (!global.settings.tabLoad && global.settings.civTabs !== 3){
        return;
    }
    let techs = {};
    let old_techs = {};
    let new_techs = {};
    let tech_categories = [];
    let old_categories = [];
    let all_categories = [];

    ['primitive','civilized','discovery','industrialized','globalized','glacial','early_space','deep_space','interstellar','intergalactic'].forEach(function (era){
        new_techs[era] = [];
    });

    const tp_era = {
        interstellar: 'solar'
    };

    let preReq = {};
    Object.keys(actions.tech).forEach(function (tech_name){
        if (!checkTechPath(tech_name)){
            return;
        }
        removeAction(actions.tech[tech_name].id);

        let isOld = checkOldTech(tech_name);

        let action = actions.tech[tech_name];
        let category = 'category' in action ? action.category : 'research';

        if (!isOld && tech_categories.indexOf(category) === -1) {
            tech_categories.push(category);
        }
        if (isOld && old_categories.indexOf(category) === -1) {
            old_categories.push(category);
        }
        if (all_categories.indexOf(category) === -1) {
            all_categories.push(category);
        }

        if (isOld === true) {
            if (!(category in old_techs)){
                old_techs[category] = [];
            }

            old_techs[category].push(tech_name);
        }
        else {
            let c_action = actions['tech'][tech_name];
            if (!checkTechQualifications(c_action,tech_name)){
                return;
            }

            let techAvail = checkTechRequirements(tech_name,preReq);
            if (!techAvail){
                return;
            }

            if (!(category in techs)) {
                techs[category] = [];
            }

            let active = techEra(c_action);
            let era = global.race['truepath'] && tp_era[active] ? tp_era[active] : active;

            if (!new_techs.hasOwnProperty(era)){
                new_techs[era] = [];
            }

            new_techs[era].push({ t: tech_name, p: techAvail === 'precog' ? true : false });
        }
    });

    clearElement($(`#tech`));
    Object.keys(new_techs).forEach(function (era){
        if (new_techs[era].length > 0){
            $(`#tech`).append(`<div><h3 class="name has-text-warning">${loc(`tech_era_${era}`)}</h3></div>`);

            new_techs[era].sort(function(a, b){
                if(actions.tech[a.t].cost.Knowledge == undefined){
                    return -1;
                }
                if(actions.tech[b.t].cost.Knowledge == undefined){
                    return 1;
                }
                if (actions.tech[a.t].cost.Omniscience != undefined && actions.tech[b.t].cost.Omniscience != undefined){
                    return actions.tech[a.t].cost.Omniscience() > actions.tech[b.t].cost.Omniscience() ? 1 : -1;
                }
                return actions.tech[a.t].cost.Knowledge() > actions.tech[b.t].cost.Knowledge() ? 1 : -1;
            });
            new_techs[era].forEach(function(tech){
                addAction('tech', tech.t, false, tech.p ? preReq : false);
            });
        }
    });

    all_categories.forEach(function(category){
        clearElement($(`#tech-dist-${category}`),true);
        clearElement($(`#tech-dist-old-${category}`),true);
    });

    old_categories.forEach(function(category){
        if(!(category in old_techs)){
            return;
        }

        $(`<div id="tech-dist-old-${category}" class="tech"></div>`)
            .appendTo('#oldTech')
            .append(`<div><h3 class="name has-text-warning">${techCategoryName(category)}</h3></div>`);

        let trick = trickOrTreat(4,12,false);
        if (trick.length > 0 && category === 'science'){
            $(`#tech-dist-old-science h3`).append(trick);
        }

        old_techs[category].forEach(function(tech_name) {
            addAction('tech', tech_name, true, false);
        });
    });
}

export function addAction(action,type,old,prediction){
    let c_action = actions[action][type];
    setAction(c_action,action,type,old,prediction)
}

export function setAction(c_action,action,type,old,prediction){
    if (checkTechQualifications(c_action,type) === false) {
        return;
    }
    let tab = action;
    if (action === 'outerSol'){
        action = 'space';
    }
    if (action === 'perkUnderground'){
        action = 'underground';
    }
    if (c_action['region']){
        action = c_action.region;
    }
    if (c_action['powered']){
        // A structure added to a region in a newer build may not exist yet in an older save (its
        // region-unlock initStruct already ran), so lazily create its state before reading it.
        if (!global[action][type] && typeof c_action.struct === 'function'){
            initStruct(c_action);
        }
        if (global[action][type] && !global[action][type]['on']){
            global[action][type]['on'] = 0;
        }
    }
    let id = c_action.id;
    removeAction(id);

    let reqs = ``;
    if (prediction && c_action && c_action.reqs){
        Object.keys(actionReqs(c_action)).forEach(function(req){
            if (prediction[req]){
                reqs += ` data-req-${req}="${prediction[req].a}"`;
            }
        });
    }

    let parent = c_action['highlight'] && c_action.highlight() ? $(`<div id="${id}" class="action hl"${reqs}></div>`) : $(`<div id="${id}" class="action"${reqs}></div>`);
    if (!checkAffordable(c_action,false,(['genes','blood'].includes(action)))){
        parent.addClass('cna');
    }
    if (!checkAffordable(c_action,true,(['genes','blood'].includes(action)))){
        parent.addClass('cnam');
    }
    let element;
    if (old){
        element = $('<span class="oldTech is-dark"><span class="aTitle">{{ title }}</span></span>');
    }
    else {
        let cst = '';
        let data = '';
        if (c_action['cost']){
            let costs = action !== 'genes' && action !== 'blood' ? adjustCosts(c_action) : c_action.cost;
            Object.keys(costs).forEach(function (res){
                let cost = costs[res]();
                if (cost > 0){
                    cst = cst + ` res-${res}`;
                    data = data + ` data-${res}="${cost}"`;
                }
            });
        }
        let clss = ``;
        if (c_action['class']){
            clss = typeof c_action['class'] === 'function' ? ` ${c_action.class()}`: ` ${c_action['class']}`;
        }
        if (prediction){ clss = ' precog'; }
        else if (c_action['aura'] && c_action.aura()){ clss = ` ${c_action.aura()}`; }
        let active = c_action['highlight'] ? (c_action.highlight() ? `<span class="is-sr-only">${loc('active')}</span>` : `<span class="is-sr-only">${loc('not_active')}</span>`) : '';
        element = $(`<a class="button is-dark${cst}${clss}"${data} v-bind:class="damaged()" v-on:click="action" role="link"><span class="aTitle" v-html="title_l(title)"></span>${active}</a><a role="button" v-on:click="describe" class="is-sr-only">{{ title }} description</a>`);
    }
    parent.append(element);

    if (c_action.hasOwnProperty('special') && ((typeof c_action['special'] === 'function' && c_action.special()) || c_action['special'] === true) ){
        let special = $(`<div class="special" role="button" v-bind:title="options(title)" @click="trigModal"><svg version="1.1" x="0px" y="0px" width="12px" height="12px" viewBox="340 140 280 279.416" enable-background="new 340 140 280 279.416" xml:space="preserve">
            <path class="gear" d="M620,305.666v-51.333l-31.5-5.25c-2.333-8.75-5.833-16.917-9.917-23.917L597.25,199.5l-36.167-36.75l-26.25,18.083
                c-7.583-4.083-15.75-7.583-23.916-9.917L505.667,140h-51.334l-5.25,31.5c-8.75,2.333-16.333,5.833-23.916,9.916L399.5,163.333
                L362.75,199.5l18.667,25.666c-4.083,7.584-7.583,15.75-9.917,24.5l-31.5,4.667v51.333l31.5,5.25
                c2.333,8.75,5.833,16.334,9.917,23.917l-18.667,26.25l36.167,36.167l26.25-18.667c7.583,4.083,15.75,7.583,24.5,9.917l5.25,30.916
                h51.333l5.25-31.5c8.167-2.333,16.333-5.833,23.917-9.916l26.25,18.666l36.166-36.166l-18.666-26.25
                c4.083-7.584,7.583-15.167,9.916-23.917L620,305.666z M480,333.666c-29.75,0-53.667-23.916-53.667-53.666s24.5-53.667,53.667-53.667
                S533.667,250.25,533.667,280S509.75,333.666,480,333.666z"/>
            </svg></div>`);
        parent.append(special);
    }
    if (c_action['on'] || c_action['off']){
        if (c_action['on']){
            let powerOn = $(`<span class="on" title="ON" v-html="val('on')"></span>`);
            parent.append(powerOn);
        }
        if (c_action['off']){
            let powerOff = $(`<span class="off" title="OFF" v-html="val('off')"></span>`);
            parent.append(powerOff);
        }
    }
    else {
        let switchable = c_action['switchable'] ? c_action.switchable() : (c_action['powered'] && global.tech['high_tech'] && global.tech['high_tech'] >= 2 && checkPowerRequirements(c_action));
        if (switchable){
            let powerOn = $(`<span role="button" :aria-label="on_label()" class="on" @click="power_on" title="ON" v-html="p_on(act.on,'${c_action.id}')"></span>`);
            let powerOff = $(`<span role="button" :aria-label="off_label()" class="off" @click="power_off" title="OFF" v-html="p_off(act.on,'${c_action.id}')"></span>`);
            parent.append(powerOn);
            parent.append(powerOff);
        }
    }
    if (c_action['count']){
        let count = c_action.count();
        if (count > 0 && (id !== 'city-gift' || count > 1) || c_action.show_count){
            element.append($(`<span class="count">${count}</span>`));
        }
    }
    else if (action !== 'tech' && global[action] && global[action][type] && (global[action][type].count >= 0 || global[action][type].show_count)){
        element.append($(`<span class="count" v-html="count(act.count,'${type}')"></span>`));
    }
    else if (action === 'blood' && global[action] && global[action][c_action.grant[0]] && global[action][c_action.grant[0]] > 0 && c_action.grant[1] === '*'){
        element.append($(`<span class="count"> ${global[action][c_action.grant[0]]} </span>`));
    }
    if (action !== 'tech' && global[action] && global[action][type] && typeof(global[action][type]['repair']) !== 'undefined'){
        element.append($(`<div class="repair"><progress class="progress" :value="repair()" :max="repairMax()"></progress></div>`));
    }
    if (old){
        $('#oldTech').append(parent);
    }
    else {
        $('#'+tab).append(parent);
    }
    if (action !== 'tech' && global[action] && global[action][type] && global[action][type].count === 0){
        $(`#${id} .count`).css('display','none');
        $(`#${id} .special`).css('display','none');
        $(`#${id} .on`).css('display','none');
        $(`#${id} .off`).css('display','none');
    }

    if (c_action['emblem']){
        let emblem = c_action.emblem();
        parent.append($(emblem));
    }

    vBind({
        el: '#'+id,
        data: {
            title: typeof c_action.title === 'string' ? c_action.title : c_action.title(),
            act: global[action][type]
        },
        methods: {
            action(args){
                if (global.settings['touch'] && togglePopover(id)){
                    return;
                }
                runAction(c_action,action,type);
            },
            describe(){
                srSpeak(srDesc(c_action,old));
            },
            trigModal(){
                if (c_action['sAction'] && typeof c_action['sAction'] === 'function'){
                    c_action.sAction()
                }
                else {
                    this.$buefy.modal.open({
                        hasModalCard: false,
                        content: '<div id="modalBox" class="modalBox"></div>'
                    });
                    modalCloseButton();

                    let checkExist = setInterval(function(){
                        if ($('#modalBox').length > 0) {
                            clearInterval(checkExist);
                            drawModal(c_action,type);
                        }
                    }, 50);
                }
            },
            // How many units the on/off switch may address. Normally every one that has been built, but
            // a structure assembled out of segments is a single machine and says so by capping this at 1.
            on_cap(){
                return c_action['on_cap'] ? c_action.on_cap() : global[action][type].count;
            },
            on_label(){
                return `on: ${global[action][type].on}`;
            },
            off_label(){
                return `off: ${this.on_cap() - global[action][type].on}`;
            },
            power_on(){
                let keyMult = keyMultiplier();
                let cap = this.on_cap();
                for (let i=0; i<keyMult; i++){
                    if (global[action][type].on < cap){
                        global[action][type].on++;
                    }
                    else {
                        break;
                    }
                }
                if (c_action['postPower']){
                    callback_queue.set([c_action, 'postPower'], [true]);
                }
            },
            power_off(){
                let keyMult = keyMultiplier();
                for (let i=0; i<keyMult; i++){
                    if (global[action][type].on > 0){
                        global[action][type].on--;
                    }
                    else {
                        break;
                    }
                }
                if (c_action['postPower']){
                    callback_queue.set([c_action, 'postPower'], [false]);
                }
            },
            repair(){
                return global[action][type].repair;
            },
            repairMax(){
                return c_action.repair();
            },
            // Damaged structures
            damaged(){
                if (global[action] && global[action][type] && typeof global[action][type]['razed'] !== 'undefined'){
                    let d = global[action][type].razed;
                    if (d > global[action][type].count){ return 'damaged severe'; }
                    else if (d > 0){ return 'damaged mild'; }
                }
                return '';
            },
            val(v){
                switch(v){
                    case 'on':
                        return c_action.on();
                    case 'off':
                        return c_action.off();
                }
            },
            p_off(p,id){
                let value = this.on_cap() - p;
                if (
                    (id === 'city-casino' && !global.race['cataclysm'] && !global.race['orbit_decayed']) || 
                    (id === 'space-spc_casino' && (global.race['cataclysm'] || global.race['orbit_decayed'])) || 
                    (id === 'tauceti-tauceti_casino' && global.tech['isolation']) ||
                    (id === 'portal-hell_casino' && global.race['warlord'])
                ){
                    let egg = easterEgg(5,12);
                    if (value === 0 && egg.length > 0){
                        return egg;
                    }
                }
                return value;
            },
            p_on(p,id){
                if (
                    (id === 'city-biolab' && !global.race['cataclysm'] && !global.race['orbit_decayed']) || 
                    ((global.race['cataclysm'] || global.race['orbit_decayed']) && id === 'space-exotic_lab') ||
                    (global.tech['isolation'] && id === 'tauceti-infectious_disease_lab') ||
                    (global.race['warlord'] && id === 'portal-twisted_lab')
                ){
                    let egg = easterEgg(12,12);
                    if (p === 0 && egg.length > 0){
                        return egg;
                    }
                }
                else if (id === 'city-garrison' || id === 'space-space_barracks' || id === 'portal-brute'){
                    let trick = trickOrTreat(1,14,true);
                    let num = id === 'city-garrison' || id === 'portal-brute' ? 13 : 0;
                    if (p === num && trick.length > 0){
                        return trick;
                    }
                }
                return p;
            },
            title_l(t){
                return t;
            },
            options(t){
                return loc(`action_options`,[t]);
            },
            count(v,t){
                // Temples and ziggurats display an adjusted count that folds in the wish and ancients bonuses. 
                if (['temple','ziggurat'].includes(t)){
                    v = templeCount(t === 'temple' ? false : true);
                }
                // Show "built/total" when some units are razed (e.g. 5/7 = 5 intact, 2 razed).
                if (global[action] && global[action][t] && global[action][t].razed > 0){
                    return `${v}/${v + global[action][t].razed}`;
                }
                return v;
            }
        }
    });

    let popClasses = c_action.hasOwnProperty('class') ? c_action.class : false;
    if (action === 'tech' && c_action['wide'] && !popClasses){
        popClasses = 'has-background-light has-text-dark pop-desc w30';
    }

    popover(id,function(){ return undefined; },{
        in: function(obj){
            // Swing the resource list round to the zone this building stands in, so the costs about
            // to be read are shown against the store that will actually meet them.
            showZoneFor(c_action);
            actionDesc(obj.popper,c_action,global[action][type],old,action,type);
        },
        out: function(){
            vBind({el: `#popTimer`},'destroy');
        },
        attach: action === 'starDock' ? 'body .modal' : '#main',
        wide: c_action['wide'],
        classes: popClasses,
        touchToggle: true,
    });
}

function runAction(c_action,action,type,queueOnly=false){
    const queueRequested = queueOnly || (global.settings.qKey && keyMap.q);
    if (c_action.id === 'spcdock-launch_ship'){
        c_action.action({isQueue: false});
    }
    else {
        switch (action){
            case 'tech':
                if (!queueRequested && checkTechRequirements(type,false) && c_action.action({isQueue: false})){
                    gainTech(type);
                    if (c_action['post']){
                        callback_queue.set([c_action, 'post'], []);
                    }
                }
                else {
                    if (!(c_action['no_queue'] && c_action['no_queue']()) && global.tech['r_queue']){
                        if (global.r_queue.queue.length < global.r_queue.max){
                            let queued = false;
                            for (let tech in global.r_queue.queue){
                                if (global.r_queue.queue[tech].id === c_action.id){
                                    queued = true;
                                    break;
                                }
                            }
                            if (!queued){
                                global.r_queue.queue.push({ id: c_action.id, action: action, type: type, label: typeof c_action.title === 'string' ? c_action.title : c_action.title(), cna: false, time: 0, bres: false, req: true });
                                resQueue();
                                drawTech();
                            }
                        }
                    }
                }
                break;
            case 'genes':
            case 'blood':
                if (c_action.action({isQueue: false})){
                    if (action === 'genes'){
                        gainGene(type);
                    }
                    else {
                        gainBlood(type);
                    }
                    if (c_action['post']){
                        callback_queue.set([c_action, 'post'], []);
                    }
                }
                break;
            default:
                {
                    let keyMult = queueOnly || c_action['no_multi'] ? 1 : keyMultiplier();
                    if (c_action['grant']){
                        keyMult = 1;
                    }
                    let grant = false;
                    let add_queue = false;
                    let loopNum = queueRequested ? 1 : keyMult;
                    // Get razed count before running the action, so we can adjust the queue if the player rebuilds a ruin by hand.
                    let razedBefore = razedCount(c_action);
                    for (let i=0; i<loopNum; i++){
                        let res = false;
                        if (queueRequested || (!(res = c_action.action({isQueue: false})))){
                            if (res !== 0 && global.tech['queue'] && (keyMult === 1 || queueRequested)){
                                let used = 0;
                                let buid_max = c_action['queue_complete'] ? c_action.queue_complete() : Number.MAX_SAFE_INTEGER;
                                for (let j=0; j<global.queue.queue.length; j++){
                                    used += Math.ceil(global.queue.queue[j].q / global.queue.queue[j].qs);
                                    if (global.queue.queue[j].id === c_action.id) {
                                        buid_max -= global.queue.queue[j].q;
                                    }
                                }
                                if (used < global.queue.max && buid_max > 0){
                                    let repeat = global.settings.qKey ? keyMult : 1;
                                    if (repeat > global.queue.max - used){
                                        repeat = global.queue.max - used;
                                    }
                                    let q_size = c_action['queue_size'] ? c_action['queue_size'] : 1;
                                    if (c_action['region']){
                                        action = c_action.id.split("-")[0];
                                    }
                                    if (global.settings.q_merge !== 'merge_never'){
                                        if (global.queue.queue.length > 0 && global.queue.queue[global.queue.queue.length-1].id === c_action.id){
                                            global.queue.queue[global.queue.queue.length-1].q += Math.min(buid_max, q_size * repeat);
                                        }
                                        else {
                                            global.queue.queue.push({ id: c_action.id, action: action, type: type, label: typeof c_action.title === 'string' ? c_action.title : c_action.title(), cna: false, time: 0, q: Math.min(buid_max, q_size * repeat), qs: q_size, t_max: 0, bres: false });
                                        }
                                    }
                                    else {
                                        for (let k=0; k<repeat && buid_max > 0; k++){
                                            global.queue.queue.push({ id: c_action.id, action: action, type: type, label: typeof c_action.title === 'string' ? c_action.title : c_action.title(), cna: false, time: 0, q: Math.min(buid_max, q_size), qs: q_size, t_max: 0, bres: false });
                                            buid_max -= q_size;
                                        }
                                    }
                                    add_queue = true;
                                }
                            }
                            break;
                        }
                        else {
                            if (global.race['inflation'] && global.tech['primitive']){
                                if (!c_action.hasOwnProperty('inflation') || c_action.inflation){
                                    global.race.inflation++;
                                }
                            }
                        }
                        grant = true;
                    }
                    if (grant){
                        postBuild(c_action,action,type);
                        // Remove from queue if rebuilding by hand a razed structure
                        let repaired = razedBefore - razedCount(c_action);
                        if (repaired > 0 && dequeueStruct(c_action,repaired)){
                            add_queue = true;
                        }
                        if (global.tech['queue'] && c_action['queue_complete']) {
                            let buid_max = c_action.queue_complete();
                            for (let i=0, j=0; j<global.queue.queue.length; i++, j++){
                                let item = global.queue.queue[j];
                                if (item.id === c_action.id) {
                                    if (buid_max < 1) {
                                        clearPopper(`q${item.id}${i}`);
                                        global.queue.queue.splice(j--,1);
                                        add_queue = true;
                                    }
                                    else if (item.q > buid_max) {
                                        item.q = buid_max;
                                        buid_max = 0;
                                    }
                                    else {
                                        buid_max -= item.q;
                                    }
                                }
                            }
                        }
                    }
                    if (add_queue){
                        buildQueue();
                    }
                    break;
                }
        }
    }
}

// Assist function for queues: returns the number of razed structures for a given action, if any.
function razedCount(c_action){
    if (!c_action || !c_action['id']){ return 0; }
    let parts = c_action.id.split('-');
    let cat = parts.shift();
    let key = parts.join('-');
    let struct = global[cat] && global[cat][key];
    return struct && typeof struct === 'object' && struct['razed'] > 0 ? struct.razed : 0;
}

// Function to remove a number of structures from the queue, if they exist. Returns true if any were removed.
function dequeueStruct(c_action,qty){
    if (!global.tech['queue'] || !global.queue.hasOwnProperty('queue')){ return false; }
    let changed = false;
    for (let i=0; i<global.queue.queue.length && qty > 0; i++){
        let item = global.queue.queue[i];
        if (item.id !== c_action.id){ continue; }
        let cut = Math.min(item.q,qty);
        item.q -= cut;
        qty -= cut;
        changed = true;
        if (item.q <= 0){
            clearPopper(`q${item.id}${i}`);
            global.queue.queue.splice(i--,1);
        }
    }
    return changed;
}

// Called after a structure is built, to handle any post-build effects such as granting tech, removing the action from the list, and updating the description.
export function postBuild(c_action,action,type){
    if (!checkAffordable(c_action)){
        let id = c_action.id;
        $(`#${id}`).addClass('cna');
    }
    if (c_action['grant']){
        let tech = c_action.grant[0];
        if (!global.tech[tech] || global.tech[tech] < c_action.grant[1]){
            global.tech[tech] = c_action.grant[1];
        }
    }
    if (c_action['grant'] || c_action['refresh']){
        removeAction(c_action.id);
        if (global.race.species === 'protoplasm'){
            drawEvolution();
        }
        else {
            drawCity();
            drawTech();
            renderSpace();
            renderFortress();
            renderTauCeti();
            renderEdenic();
            renderUnderground();
            renderSurface();
        }
    }
    if (c_action['post']){
        callback_queue.set([c_action, 'post'], []);
    }
    updateDesc(c_action,action,type);
}

export function setPlanet(opt){
    var biome = 'grassland';
    let trait = [];
    var orbit = 365;
    let geology = {};
    let custom = false;

    if (global.stats.achieve['lamentis'] && global.stats.achieve.lamentis.l >= 4 && global.custom['planet'] && opt.custom && opt.custom.length > 0 && Math.floor(seededRandom(0,10)) === 0){
        custom = opt.custom[Math.floor(seededRandom(0,opt.custom.length))];
        let target = custom.split(':');

        if (global.custom.planet[target[0]] && global.custom.planet[target[0]][target[1]]){
            let p = deepClone(global.custom.planet[target[0]][target[1]]);
            biome = p.biome;
            trait = p.traitlist;
            orbit = p.orbit;
            geology = p.geology;
            trait.sort();
        }
        else {
            custom = false;
        }
    }
    if (!custom){
        biome = buildPlanet('biome',opt);
        trait = buildPlanet('trait',opt,{biome: biome});
        trait.sort();

        let max = Math.floor(seededRandom(0,3));
        let top = 30;
        if (global.stats.achieve['whitehole']){
            top += global.stats.achieve['whitehole'].l * 5;
            max += global.stats.achieve['whitehole'].l;
        }
        if (biome === 'eden'){
            top += 5;
        }

        for (let i=0; i<max; i++){
            switch (Math.floor(seededRandom(0,10))){
                case 0:
                    geology['Copper'] = ((Math.floor(seededRandom(0,top)) - 10) / 100);
                    break;
                case 1:
                    geology['Iron'] = ((Math.floor(seededRandom(0,top)) - 10) / 100);
                    break;
                case 2:
                    geology['Aluminium'] = ((Math.floor(seededRandom(0,top)) - 10) / 100);
                    break;
                case 3:
                    geology['Coal'] = ((Math.floor(seededRandom(0,top)) - 10) / 100);
                    break;
                case 4:
                    geology['Oil'] = ((Math.floor(seededRandom(0,top)) - 10) / 100);
                    break;
                case 5:
                    geology['Titanium'] = ((Math.floor(seededRandom(0,top)) - 10) / 100);
                    break;
                case 6:
                    geology['Uranium'] = ((Math.floor(seededRandom(0,top)) - 10) / 100);
                    break;
                case 7:
                    if (global.stats.achieve['whitehole']){
                        geology['Iridium'] = ((Math.floor(seededRandom(0,top)) - 10) / 100);
                    }
                    break;
                default:
                    break;
            }
        }
        switch (biome){
            case 'hellscape':
                orbit = 666;
                break;
            case 'eden':
                orbit = 777;
                break;
            default:
                {
                    let maxOrbit = 600;
                    if (trait.includes('elliptical')){
                        maxOrbit += 200;
                    }
                    if (trait.includes('kamikaze')){
                        maxOrbit += 100;
                    }
                    orbit = Math.floor(seededRandom(200,maxOrbit));
                }
                break;
        }
    }

    let num = Math.floor(seededRandom(0,10000));
    var id = biome+num;
    id = id.charAt(0).toUpperCase() + id.slice(1);

    let traits = '';
    trait.forEach(function(t){
        if (planetTraits.hasOwnProperty(t)){
            traits += `${planetTraits[t].label} `;
        }
    });

    let title = `${traits}${biomes[biome].label} ${num}`;
    var parent = $(`<div id="${id}" class="action"></div>`);
    var element = $(`<a class="button is-dark" v-on:click="action" role="link"><span class="aTitle">${title}</span></a>`);
    parent.append(element);

    $('#evolution').append(parent);

    let srDescButton = $(`<a class="is-sr-only" role="button">${title} description</a>`);
    $('#evolution').append(srDescButton);

    let popper = false;
    let gecked = 0;
    popover(id,function(obj){
        popper = obj;
        planetDesc(obj,title,biome,orbit,trait,geology,gecked);
        return undefined;
    },{
        classes: `has-background-light has-text-dark`
    });

    $('#'+id).on('click',function(){
        if (global.stats.achieve['lamentis'] && global.stats.achieve.lamentis.l >= 5 && global.race.hasOwnProperty('geck') && global.race.geck > 0){
            Object.keys(geology).forEach(function (g){
                geology[g] += Math.floor(seededRandom(0,7)) / 100;
            });
            if (gecked > 0){
                let odds = 8 - gecked;
                if (odds < 1){ odds = 1; }
                if (Math.floor(seededRandom(0,odds)) === 0){
                    biome = buildPlanet('biome',opt);
                }
            }
            if (Math.floor(seededRandom(0,2)) === 0){
                let pT = buildPlanet('trait',opt,{biome: biome, cap: 1});
                if (pT.length > 0){
                    if (trait.includes(pT[0])){
                        let idx = trait.indexOf(pT[0]);
                        trait.splice(idx, 1);
                    }
                    else if (pT[0] !== undefined){
                        trait.push(pT[0]);
                    }
                    traits = '';
                    trait.forEach(function(t){
                        if (planetTraits.hasOwnProperty(t)){
                            traits += `${planetTraits[t].label} `;
                        }
                    });
                }
            }
            title = `${traits}${biomes[biome].label} ${num}`;
            $(`#${id} .aTitle`).html(title);
            srDescButton.html(title + ' description');
            gecked++;
            global.race.geck--;
            if (!global.race.hasOwnProperty('gecked')){
                global.race['gecked'] = 0;
            }
            global.race.gecked++;
            clearElement(popper.popper);
            planetDesc(popper,title,biome,orbit,trait,geology,gecked);
        }
        else {
            delete global.race['geck'];
            if (global.race['gecked']){
                global.stats.geck += global.race.gecked;
            }
            global.race['chose'] = id;
            global.city.biome = biome;
            global.city.calendar.orbit = orbit;
            global.city.geology = geology;
            global.city.ptrait = trait;
            if (gecked > 0){
                global.race['rejuvenated'] = true;
            }
            clearElement($('#evolution'));
            clearPopper();
            drawEvolution();
        }
    });

    srDescButton.on('click', function() {
        srPlanetDesc(title, biome, orbit, trait, geology, gecked);
    });

    return custom ? custom : (biome === 'eden' ? 'hellscape' : biome);
}

function planetDesc(obj,title,biome,orbit,trait,geology,gecked){
    obj.popper.append($(`<div>${loc('set_planet',[title,biomes[biome].label,orbit])}</div>`));
    obj.popper.append($(`<div>${biomes[biome].desc}</div>`));
    if (trait.length > 0){
        trait.forEach(function(t){
            obj.popper.append($(`<div>${planetTraits[t].desc}</div>`));
        });
    }

    let pg = planetGeology(geology);
    if (pg.length > 0){
        obj.popper.append($(`<div>${pg}</div>`));
    }
    if (gecked && gecked > 0){
        obj.popper.append($(`<div class="has-text-special">${loc(`rejuvenated`)}</div>`));
    }
    return undefined;
}

function srPlanetDesc(title,biome,orbit,trait,geology,gecked){
    let desc = '';
    desc = desc + `<div>${loc('set_planet',[title,biomes[biome].label,orbit])}</div>`;
    desc = desc + `<div>${biomes[biome].desc}</div>`;
    if (trait.length > 0){
        trait.forEach(function(t){
            desc = desc + `<div>${planetTraits[t].desc}</div>`;
        });
    }

    let pg = planetGeology(geology);
    if (pg.length > 0){
        // modify geology text to have it be spoken better
        pg = pg.replaceAll(': <span', '<span');
        pg = pg.replaceAll('</span></div>', ',</span></div>'); // add commas after each list item
        pg = pg.replace(/,(?!.*,)/, '.'); // replace trailing comma with period

        desc = desc + `<div>${pg}</div>`;
    }
    if (gecked && gecked > 0){
        desc = desc + `<div class="has-text-special">${loc(`rejuvenated`)}</div>`;
    }
    srSpeak(desc);
}

function buildPlanet(aspect,opt,args){
    args = args || {};
    if (aspect === 'biome'){
        let biome = 'grassland';
        let max_bound = !opt.hell && global.stats.portals >= 1 ? 7 : 6;
        let subbiome = Math.floor(seededRandom(0,3)) === 0 ? true : false;
        let uAffix = universeAffix();
        switch (Math.floor(seededRandom(0,max_bound))){
            case 0:
                {
                    let sb = subbiome && global.stats.achieve['biome_grassland'] && global.stats.achieve.biome_grassland[uAffix] && global.stats.achieve.biome_grassland[uAffix] > 0;
                    biome = sb ? 'savanna' : 'grassland';
                }
                break;
            case 1:
                {
                    let sb = subbiome && global.stats.achieve['biome_oceanic'] && global.stats.achieve.biome_oceanic[uAffix] && global.stats.achieve.biome_oceanic[uAffix] > 0;
                    biome = sb ? 'swamp' : 'oceanic';
                }
                break;
            case 2:
                {
                    let sb = subbiome && global.stats.achieve['biome_forest'] && global.stats.achieve.biome_forest[uAffix] && global.stats.achieve.biome_forest[uAffix] > 0;
                    biome = sb ? (Math.floor(seededRandom(0,2)) === 0 ? 'taiga' : 'swamp') : 'forest';
                }
                break;
            case 3:
                {
                    let sb = subbiome && global.stats.achieve['biome_desert'] && global.stats.achieve.biome_desert[uAffix] && global.stats.achieve.biome_desert[uAffix] > 0;
                    biome = sb ? 'ashland' : 'desert';
                }
                break;
            case 4:
                {
                    let sb = subbiome && global.stats.achieve['biome_volcanic'] && global.stats.achieve.biome_volcanic[uAffix] && global.stats.achieve.biome_volcanic[uAffix] > 0;
                    biome = sb ? 'ashland' : 'volcanic';
                }
                break;
            case 5:
                {
                    let sb = subbiome && global.stats.achieve['biome_tundra'] && global.stats.achieve.biome_tundra[uAffix] && global.stats.achieve.biome_tundra[uAffix] > 0;
                    biome = sb ? 'taiga' : 'tundra';
                }
                break;
            case 6:
                biome = global.race.universe === 'evil' ? 'eden' : 'hellscape';
                break;
            default:
                biome = 'grassland';
                break;
        }
        return biome;
    }
    else if (aspect === 'trait'){
        let trait = [];
        let cap = args['cap'] || 2;
        for (let i=0; i<cap; i++){
            let top = 18 + (9 * i);
            switch (Math.floor(seededRandom(0,top))){
                case 0:
                    if (!trait.includes('toxic')){
                        trait.push('toxic');
                    }
                    break;
                case 1:
                    if (!trait.includes('mellow')){
                        trait.push('mellow');
                    }
                    break;
                case 2:
                    if (!trait.includes('rage')){
                        trait.push('rage');
                    }
                    break;
                case 3:
                    if (!trait.includes('stormy')){
                        trait.push('stormy');
                    }
                    break;
                case 4:
                    if (!trait.includes('ozone')){
                        trait.push('ozone');
                    }
                    break;
                case 5:
                    if (!trait.includes('magnetic')){
                        trait.push('magnetic');
                    }
                    break;
                case 6:
                    if (!trait.includes('trashed')){
                        trait.push('trashed');
                    }
                    break;
                case 7:
                    if (!trait.includes('elliptical')){
                        trait.push('elliptical');
                    }
                    break;
                case 8:
                    if (!trait.includes('flare')){
                        trait.push('flare');
                    }
                    break;
                case 9:
                    if (!trait.includes('dense')){
                        trait.push('dense');
                    }
                    break;
                case 10:
                    if (!trait.includes('unstable')){
                        trait.push('unstable');
                    }
                    break;
                case 11:
                    if (!trait.includes('permafrost') && !['volcanic','ashland','hellscape'].includes(args['biome'])){
                        trait.push('permafrost');
                    }
                    break;
                case 12:
                    if (!trait.includes('retrograde')){
                        trait.push('retrograde');
                    }
                    break;
                case 13:
                    if (!trait.includes('kamikaze')){
                        trait.push('kamikaze');
                    }
                    break;
                default:
                    break;
            }
        }
        return trait;
    }
}

// Returns true when side effects associated with the new structure being powered on should occur. Can return false even when alwaysPowered is enabled.
export function powerOnNewStruct(c_action){
    let parts = c_action.id.split('-');
    if (!global.hasOwnProperty(parts[0]) || !global[parts[0]].hasOwnProperty(parts[1])){
        return false;
    }

    // Electricity: production is negative, consumption is positive
    let need_p = c_action.hasOwnProperty('powered') && c_action.powered() > 0;
    let can_p = !need_p;
    let gov_replicator = global.race.hasOwnProperty('governor') && global.race.governor.hasOwnProperty('tasks') && global.race.hasOwnProperty('replicator') && Object.values(global.race.governor.tasks).includes('replicate') && global.race.governor.config.replicate.pow.on && global.race.replicator.pow > 0;
    if (need_p && global.city.hasOwnProperty('powered') && checkPowerRequirements(c_action)){
        let power = global.city.power;
        if (gov_replicator){
            power += global.race.replicator.pow;
        }
        can_p = c_action.powered() <= power;
    }

    // Support: production is positive, consumption is negative
    let need_s = c_action.hasOwnProperty('s_type') && c_action.hasOwnProperty('support') && c_action.support() < 0;
    let can_s = !need_s;
    if (need_s){
        let grids = gridDefs();
        let s_r = grids[c_action.s_type].r;
        let s_rs = grids[c_action.s_type].rs;
        can_s = global[s_r][s_rs].support - c_action.support() <= global[s_r][s_rs].s_max;
    }

    if (can_p && can_s || global.settings.alwaysPower){
        global[parts[0]][parts[1]].on++;
        if (need_p){
            global.city.power -= c_action.powered();
            if (gov_replicator){
                gov_tasks.replicate.task();
            }
        }
        if (c_action['postPower']){
            callback_queue.set([c_action, 'postPower'], [true]);
        }
        return true;
    }
    return false;
}

// Return the powered/supported/enabled quantity of a struct.
export function getStructNumActive(c_action,wiki){
    let parts = c_action.id.split('-');
    if (!global.hasOwnProperty(parts[0]) || !global[parts[0]].hasOwnProperty(parts[1])){
        return 0;
    }

    // For all 3 struct types (switchable, powered, support), the "on" field is named in the same way
    let num_on = global[parts[0]][parts[1]].on;
    if (!num_on){ // This is also a null check
        return 0;
    }

    // Electricity: production is negative, consumption is positive
    if (c_action.hasOwnProperty('powered') && c_action.powered() > 0) {
        if (global.city.hasOwnProperty('powered') && checkPowerRequirements(c_action)){
            // The p_on struct is empty in the wiki view and right when the page has been reloaded
            if (p_on.hasOwnProperty(parts[1])){
                num_on = Math.min(num_on, p_on[parts[1]]);
            }
        }
        else {
            num_on = 0;
        }
    }

    // Support: production is positive, consumption is negative
    if (c_action.hasOwnProperty('s_type') && c_action.hasOwnProperty('support') && c_action.support() < 0){
        let found_support = false;
        if (support_on.hasOwnProperty(parts[1])){
            found_support = true;
            num_on = Math.min(num_on, support_on[parts[1]]);
        }
        if (int_on.hasOwnProperty(parts[1])){
            found_support = true;
            num_on = Math.min(num_on, int_on[parts[1]]);
        }
        if (gal_on.hasOwnProperty(parts[1])){
            found_support = true;
            num_on = isStargateOn(wiki) ? Math.min(num_on, gal_on[parts[1]]) : 0;
        }
        if (spire_on.hasOwnProperty(parts[1])){
            found_support = true;
            num_on = Math.min(num_on, spire_on[parts[1]]);
        }

        // The support_on structs are empty in the wiki view and right when the page has been reloaded
        // This means that the wiki can be wrong, but we can at least check "max" support
        if (!found_support) {
            let grids = gridDefs();
            // Keep the configured count until its support grid has an anchor.
            let grid = grids[c_action.s_type];
            let s_r = grid ? grid.r : false;
            let anchor = s_r && grid.rs && global[s_r] ? global[s_r][grid.rs] : false;
            if (s_r === 'galaxy' && !isStargateOn(wiki)){
                num_on = 0;
            }
            else if (anchor && anchor.hasOwnProperty('s_max')){
                let max_s = Math.floor(anchor.s_max / -c_action.support());
                num_on = Math.min(num_on, max_s);
            }
        }
    }

    return num_on;
}

export function planetGeology(geology){
    let geo_traits = ``;
    if (Object.keys(geology).length > 0){
        let good = ``;
        let bad = ``;
        let numShow = global.stats.achieve['miners_dream'] ? (global.stats.achieve['miners_dream'].l >= 4 ? global.stats.achieve['miners_dream'].l * 2 - 3 : global.stats.achieve['miners_dream'].l) : 0;
        if (global.stats.achieve['lamentis'] && global.stats.achieve.lamentis.l >= 0){ numShow++; }
        for (let key in geology){
            if (key !== 0){
                if (geology[key] > 0) {
                    let res_val = `<div class="has-text-advanced pGeo">${loc(`resource_${key}_name`)}`;
                    if (numShow > 0) {
                        res_val += `: <span class="has-text-success">+${Math.round((geology[key] + 1) * 100 - 100)}%</span>`;
                        numShow--;
                    }
                    else {
                        res_val += `: <span class="has-text-success">${loc('bonus')}</span>`;
                    }
                    res_val += `</div>`;
                    good = good + res_val;
                }
                else if (geology[key] < 0){
                    let res_val = `<div class="has-text-caution pGeo">${loc(`resource_${key}_name`)}`;
                    if (numShow > 0) {
                        res_val += `: <span class="has-text-danger">${Math.round((geology[key] + 1) * 100 - 100)}%</span>`;
                        numShow--;
                    }
                    else {
                        res_val += `: <span class="has-text-danger">${loc('malus')}</span>`;
                    }
                    res_val += `</div>`;
                    bad = bad + res_val
                }
            }
        }
        geo_traits = `<div class="pGeoList flexAround">${good}${bad}</div>`;
    }
    return geo_traits;
}

function srDesc(c_action,old){
    let desc = typeof c_action.desc === 'string' ? c_action.desc : c_action.desc();
    if (desc.endsWith('</div>')){
        desc = desc.slice(0, -6) + '. </div>'; // the period was sometimes spoken when outside the div
    }
    else {
        desc = desc + '. ';
    }
    let preAffordableLen = desc.length;
    let preResCostsLen = 0;
    if (c_action.cost && !old){
        if (checkAffordable(c_action)){
            desc = desc + loc('affordable') + '. ';
        }
        else {
            desc = desc + loc('not_affordable') + '. ';
        }
        desc = desc + 'Costs: ';
        preResCostsLen = desc.length;
        let type = c_action.id.split('-')[0];
        var costs = type !== 'genes' && type !== 'blood' ? adjustCosts(c_action) : c_action.cost;
        Object.keys(costs).forEach(function (res){
            if (res === 'Custom'){
                let custom = costs[res]();
                desc = desc + custom.label;
            }
            else if (res === 'Structs'){
                let structs = costs[res]();
                Object.keys(structs).forEach(function (region){
                    Object.keys(structs[region]).forEach(function (struct){
                        let label = '';
                        const check_on = structs[region][struct].hasOwnProperty('on');
                        let num_on;
                        if (structs[region][struct].hasOwnProperty('s')){
                            let sector = structs[region][struct].s;
                            label = typeof actions[region][sector][struct].title === 'string' ? actions[region][sector][struct].title : actions[region][sector][struct].title();
                            if (check_on){
                                num_on = getStructNumActive(actions[region][sector][struct]);
                            }
                        }
                        else {
                            label = typeof actions[region][struct].title === 'string' ? actions[region][struct].title : actions[region][struct].title();
                            if (check_on){
                                num_on = getStructNumActive(actions[region][struct]);
                            }
                        }
                        desc = desc + `${label}: ${structs[region][struct].count}. `;

                        if (!global[region][struct]){
                            desc = desc + `${loc('insufficient')} ${label}. `;
                        }
                        else if (Math.ceil(structs[region][struct].count / hugeScale(1)) > global[region][struct].count){
                            desc = desc + `${loc('insufficient')} ${label}. `;
                        }
                        else if (check_on && Math.ceil(structs[region][struct].on / hugeScale(1)) > num_on){
                            desc = desc + `${loc('insufficient')} ${label} enabled. `;
                        }
                    });
                });
            }
            else if (global.prestige.hasOwnProperty(res)){
                let res_cost = costs[res]();
                if (res_cost > 0){
                    if (res === 'Plasmid' && global.race.universe === 'antimatter'){
                        res = 'AntiPlasmid';
                    }
                    let label = loc(`resource_${res}_name`);
                    desc = desc + `${label}: ${res_cost}. `;
                    if (global.prestige[res].count < res_cost){
                        desc = desc + `${loc('insufficient')} ${label}. `;
                    }
                }
            }
            else if (res === 'Supply'){
                let res_cost = costs[res]();
                if (res_cost > 0){
                    let label = loc(`resource_${res}_name`);
                    desc = desc + `${label}: ${res_cost}. `;
                    if (global.portal.purifier.supply < res_cost){
                        desc = desc + `${loc('insufficient')} ${label}. `;
                    }
                }
            }
            else if (res === 'HellArmy'){
                let res_cost = costs[res]();
                if (res_cost > 0){
                    let label = loc('fortress_troops');
                    desc = desc + `${label}: ${res_cost}. `;
                    if (global.portal.fortress.garrison - (global.portal.fortress.patrols * global.portal.fortress.patrol_size) < res_cost){
                        desc = desc + `${loc('insufficient')} ${label}. `;
                    }
                }
            }
            else if (res === 'Troops'){
                let res_cost = costs[res]();
                if (res_cost > 0){
                    let label = global.tech['world_control'] && !global.race['truepath'] ? loc('civics_garrison_peacekeepers') : loc('civics_garrison_soldiers');
                    desc = desc + `${label}: ${res_cost}. `;
                    if (garrisonSize() < res_cost){
                        desc = desc + `${loc('insufficient')} ${label}. `;
                    }
                }
            }
            else if (res !== 'Morale' && res !== 'Army' && res !== 'Bool'){
                let res_cost = costs[res]();
                let f_res = res === 'Species' ? global.race.species : res;
                if (res_cost > 0){
                    let label = f_res === 'Money' ? '$' : global.resource[f_res].name+': ';
                    label = label.replace("_", " ");

                    let display_cost = sizeApproximation(res_cost,1);
                    desc = desc + `${label}${display_cost}. `;
                    if (global.resource[f_res].amount < res_cost){
                        desc = desc + `${loc('insufficient')} ${global.resource[f_res].name}. `;
                    }
                }
            }
        });
    }

    // if no res costs were found remove the stray text "affordable Costs:" or the equivalent for the current language
    if (desc.length === preResCostsLen){
        desc = desc.slice(0, preAffordableLen);
    }

    if (c_action.effect){
        let effect = typeof c_action.effect === 'string' ? c_action.effect : c_action.effect();
        if (effect){
            desc = desc + effect;
            if (desc.endsWith('</div>')){
                desc = desc.slice(0, -6) + '. </div>';
            }
            else {
                desc = desc + '. ';
            }
        }
    }
    if (c_action.flair){
        let flair = typeof c_action.flair === 'string' ? c_action.flair : c_action.flair();
        if (flair){
            desc = desc + flair + '.';
        }
    }

    return desc.replace("..",".");
}

function canTouchQueue(c_action,action,bulk){
    if (action === 'tech'){
        return global.tech.r_queue && !(c_action.no_queue && c_action.no_queue());
    }
    if (!global.tech.queue || ['evolution','genes','blood'].includes(action) || c_action.id === 'spcdock-launch_ship'){
        return false;
    }
    return bulk || (c_action.queue_complete && c_action.queue_complete() > 0);
}

// Reuse the keyboard queue path, even if the item is affordable or the queue key is disabled.
function queueFromTouch(c_action,action,type){
    const research = action === 'tech';
    const list = research ? global.r_queue : global.queue;
    const quantity = () => list.queue.reduce((n,item) => n + (item.id === c_action.id ? item.q || 1 : 0), 0);
    const before = quantity();
    runAction(c_action,action,type,true);
    const after = quantity();

    // The research popover can disappear when the tech list is redrawn.
    const note = document.createElement('div');
    note.id = 'queueFeedback';
    note.setAttribute('role','status');
    if (after > before){
        const name = list.queue.find(item => item.id === c_action.id).label;
        note.textContent = loc('touch_queued',[name]) + (after > 1 ? ' (' + after + ')' : '');
    }
    else if (research && before){
        note.textContent = loc('touch_already_queued');
    }
    else {
        const used = list.queue.reduce((n,item) => n + (research ? 1 : Math.ceil(item.q / item.qs)),0);
        note.textContent = loc(used >= list.max ? 'touch_queue_full' : 'touch_queue_limit');
    }
    document.getElementById(note.id)?.remove();
    document.body.appendChild(note);
    setTimeout(() => note.remove(),1350);
}

export function actionDesc(parent,c_action,obj,old,action,a_type,bres){
    clearElement(parent);
    var desc = typeof c_action.desc === 'string' ? c_action.desc : c_action.desc();
    bres = bres || false;

    let buildable = true;
    if (c_action['queue_complete']){
        let left = c_action.queue_complete();
        if (left === false || (c_action.hasOwnProperty('struct') && left < 1)){
            buildable = false;
        }
    }

    if (action && a_type && buildable && global.settings['touch']){
        let bulk = c_action.hasOwnProperty('struct');
        let label = c_action.hasOwnProperty('touchlabel') ? c_action.touchlabel : loc('construct');
        let row = $(`<div class="touchBuild"></div>`);
        let one = $(`<a id="touchButton" class="button is-dark touchButton">${label}</a>`);
        row.append(one);
        one.on('click', function(){
            runAction(c_action,action,a_type);
        });
        if (bulk){
            let five = $(`<a id="touchButton5" class="button is-dark touchButton touchButton5">${loc('touch_build_5x')}</a>`);
            row.append(five);
            five.on('click', function(){
                for (let i=0; i<5; i++){
                    runAction(c_action,action,a_type);
                }
            });
        }
        if (!old && canTouchQueue(c_action,action,bulk)){
            const button = $('<button type="button" id="touchQueue" class="button is-dark touchButton"></button>');
            button.text(loc('queue'));
            button.on('click', () => queueFromTouch(c_action,action,a_type));
            row.append(button);
        }
        parent.append(row);
    }

    parent.append($(`<div>${desc}</div>`));

    let type = c_action.id.split('-')[0];
    if (c_action['category'] && type === 'tech' && !old){
        parent.append($(`<div class="has-text-flair">${loc('tech_dist_category')}: ${techCategoryName(c_action.category)}</div>`));
    }

    let tc = timeCheck(c_action,false,true);
    if (c_action.cost && !old){
        let empty = true;
        // Store the paying world on the cost list.
        const pool = actionPool(c_action);
        var cost = $(`<div class="costList"${pool ? ` data-pool="${pool}"` : ``}></div>`);

        var costs = type !== 'genes' && type !== 'blood' ? adjustCosts(c_action) : c_action.cost;
        Object.keys(costs).forEach(function (res){
            if (res === 'Custom'){
                let custom = costs[res]();
                cost.append($(`<div>${custom.label}</div>`));
                empty = false;
            }
            else if (res === 'Structs'){
                let structs = costs[res]();
                Object.keys(structs).forEach(function (region){
                    Object.keys(structs[region]).forEach(function (struct){
                        let label = '';
                        const check_on = structs[region][struct].hasOwnProperty('on');
                        let num_on;
                        let res_cost = check_on ? structs[region][struct].on : structs[region][struct].count;
                        res_cost = Math.ceil(res_cost / hugeScale(1));
                        let color = 'has-text-dark';
                        let aria = '';

                        if (structs[region][struct].hasOwnProperty('s')){
                            const sector = structs[region][struct].s;
                            label = typeof actions[region][sector][struct].title === 'string' ? actions[region][sector][struct].title : actions[region][sector][struct].title();
                            if (check_on){
                                num_on = getStructNumActive(actions[region][sector][struct]);
                            }
                        }
                        else {
                            label = typeof actions[region][struct].title === 'string' ? actions[region][struct].title : actions[region][struct].title();
                            if (check_on){
                                num_on = getStructNumActive(actions[region][struct]);
                            }
                        }

                        if (!global[region][struct]){
                            color = 'has-text-danger';
                            aria = ' <span class="is-sr-only">(blocking resource)</span>';
                        }
                        else if (Math.ceil(structs[region][struct].count / hugeScale(1)) > global[region][struct].count){
                            color = 'has-text-danger';
                            aria = ' <span class="is-sr-only">(blocking resource)</span>';
                        }
                        else if (check_on && Math.ceil(structs[region][struct].on / hugeScale(1)) > num_on){
                            color = 'has-text-alert';
                        }

                        empty = false;
                        cost.append($(`<div class="${color}">${label}: ${res_cost}${aria}</div>`));
                    });
                });
            }
            else if (global.prestige.hasOwnProperty(res)){
                let res_cost = costs[res]();
                if (res_cost > 0){
                    if (res === 'Plasmid' && global.race.universe === 'antimatter'){
                        res = 'AntiPlasmid';
                    }
                    let label = loc(`resource_${res}_name`);
                    let color = 'has-text-dark';
                    let aria = '';
                    if (global.prestige[res].count < res_cost){
                        color = 'has-text-danger';
                        aria = ' <span class="is-sr-only">(blocking resource)</span>';
                    }
                    empty = false;
                    cost.append($(`<div class="${color} res-${res}" data-${res}="${res_cost}">${label}: ${res_cost}${aria}</div>`));
                }
            }
            else if (res === 'Supply'){
                let res_cost = costs[res]();
                if (res_cost > 0){
                    let label = loc(`resource_${res}_name`);
                    let color = 'has-text-dark';
                    let aria = '';
                    if (global.portal.purifier.supply < res_cost){
                        color = 'has-text-danger';
                        aria = ' <span class="is-sr-only">(blocking resource)</span>';
                    }
                    empty = false;
                    cost.append($(`<div class="${color} res-${res}" data-${res}="${res_cost}">${label}: ${res_cost}${aria}</div>`));
                }
            }
            else if (res === 'Spent_Fossil'){ //this is more like a tracker of how much you have spent of a resource instead of an actual resource.
                let res_cost = costs[res]();
                let color = 'has-text-dark';
                if (res_cost > 0){
                    let label = loc(`resource_Fossil_name`);
                    if(global.resource.Spent_Fossil.amount + res_cost > fossilCount()){
                        color = 'has-text-danger';
                    }
                    empty = false;
                    //no res-${res}, this would otherwise cause midLoop to update the tooltip, changing resource color.
                    cost.append($(`<div class="${color} ${res}" data-${res}="${res_cost}">${label}: ${res_cost}</div>`));
                }
            }
            else if (res !== 'Morale' && res !== 'Army' && res !== 'Bool'){
                let res_cost = costs[res]();
                if (res_cost > 0){
                    let aria = '';
                    let f_res = res === 'Species' ? global.race.species : res;
                    if (res === 'HellArmy'){
                        let label = loc('fortress_troops');
                        let color = 'has-text-dark';
                        if (global.portal.fortress.garrison - (global.portal.fortress.patrols * global.portal.fortress.patrol_size) < res_cost){
                            if (tc.r === f_res){
                                color = 'has-text-danger';
                                aria = ' <span class="is-sr-only">(blocking resource)</span>';
                            }
                            else {
                                color = 'has-text-alert';
                            }
                        }
                        empty = false;
                        cost.append($(`<div class="${color}" data-${res}="${res_cost}">${label}: ${res_cost}${aria}</div>`));
                    }
                    else if (res === 'Troops'){
                        let label = global.tech['world_control'] && !global.race['truepath'] ? loc('civics_garrison_peacekeepers') : loc('civics_garrison_soldiers');
                        let color = 'has-text-dark';
                        if (garrisonSize() < res_cost){
                            if (tc.r === f_res){
                                color = 'has-text-danger';
                                aria = ' <span class="is-sr-only">(blocking resource)</span>';
                            }
                            else {
                                color = 'has-text-alert';
                            }
                        }
                        empty = false;
                        cost.append($(`<div class="${color}" data-${res}="${res_cost}">${label}: ${res_cost}${aria}</div>`));
                    }
                    else {
                        let label = f_res === 'Money' ? '$' : global.resource[f_res].name+': ';
                        label = label.replace("_", " ");
                        let color = 'has-text-dark';
                        let aria = '';
                        // Against the store this building would actually be paid from.
                        if (poolHeld(f_res, pool) < res_cost){
                            if (tc.r === f_res){
                                color = 'has-text-danger';
                                aria = ' <span class="is-sr-only">(blocking resource)</span>';
                            }
                            else {
                                color = 'has-text-alert';
                            }
                            if (bres && bres !== res && tc.r === f_res){
                                color += ' grad-from-left';
                                aria = ' <span class="is-sr-only">(first blocking resource)</span>';
                            }
                            else if (bres && bres === res && tc.r !== f_res){
                                color += ' grad-from-left-warn';
                            }
                        }
                        else if (bres && bres === res){
                            color += ' grad-from-right';
                            aria = ' <span class="is-sr-only">(last blocking resource)</span>';
                        }
                        let display_cost = sizeApproximation(res_cost,1);
                        empty = false;
                        cost.append($(`<div class="${color} res-${res}" data-${f_res}="${res_cost}">${label}${display_cost}${aria}</div>`));
                    }
                }
            }
        });
        if (!empty){
            parent.append(cost);
        }
    }
    if (c_action.effect){
        var effect = typeof c_action.effect === 'string' ? c_action.effect : c_action.effect();
        if (effect){
            parent.append($(`<div>${effect}</div>`));
        }
    }
    if (c_action.flair){
        var flair = typeof c_action.flair === 'string' ? c_action.flair : c_action.flair();
        parent.append($(`<div class="flair has-text-flair">${flair}</div>`));
        parent.addClass('flair');
    }

    if (c_action['reqs']){
        let reqList = [];
        Object.keys(actionReqs(c_action)).forEach(function(r){
            let req = $(`#${c_action.id}`).attr(`data-req-${r}`);
            if (req){
                reqList.push(typeof actions.tech[req].title === 'string' ? actions.tech[req].title : actions.tech[req].title());
            }
        });
        if (reqList.length > 0){
            let listing = reqList.join(', ');
            parent.append($(`<div class="has-text-caution">${loc('requires_tech',[listing])}</div>`));
        }
    }

    if (!old && c_action.id.substring(0,5) !== 'blood' && !checkAffordable(c_action) && checkAffordable(c_action,true)){
        if (typeof obj === 'string' && obj === 'notimer'){
            return;
        }
        if (obj && obj['time']){
            parent.append($(`<div id="popTimer" class="flair has-text-advanced">{{ timer(time) }}</div>`));
            vBind({
                el: '#popTimer',
                data: obj,
                methods: {
                    timer(t){
                        return loc('action_ready',[t]);
                    }
                }
            });
        }
        else {
            let time = timeFormat(tc.t);
            parent.append($(`<div class="flair has-text-advanced">${loc('action_ready',[time])}</div>`));
        }
    }
    if (c_action.id === 'portal-spire' || (c_action.id === 'portal-waygate' && global.tech.waygate >= 2)){
        if (obj && obj['time']){
            parent.append($(`<div id="popTimer" class="flair has-text-advanced">{{ timer(time) }}</div>`));
            vBind({
                el: '#popTimer',
                data: obj,
                methods: {
                    timer(t){
                        let time = !c_action.hasOwnProperty('mscan') || (c_action.hasOwnProperty('mscan') && c_action.mscan() > 0) ? t : '???';
                        return loc('floor_clearing',[time]);
                    }
                }
            });
        }
    }
    if(c_action.id === "portal-devilish_dish"){
        if (obj && obj['time']){
            parent.append($(`<div id="popTimer" class="flair has-text-advanced">{{ timer(time) }}</div>`));
            vBind({
                el: '#popTimer',
                data: obj,
                methods: {
                    timer(t){
                        let time = !c_action.hasOwnProperty('mscan') || (c_action.hasOwnProperty('mscan') && c_action.mscan() > 0) ? t : '???';
                        return loc('action_done',[time]);
                    }
                }
            });
        }
    }
}

export function removeAction(id){
    clearElement($(`#${id}`),true);
    clearPopper(id);
}

export function updateDesc(c_action,category,action){
    var id = c_action.id;
    if (global[category] && global[category][action] && global[category][action]['count']){
        if(!c_action.hasOwnProperty('count')){
            let cnt = global[category][action].count;
            let dmg = global[category][action].razed;
            $(`#${id} .count`).html(dmg > 0 ? `${cnt}/${cnt + dmg}` : cnt);
        }
        if (global[category][action] && global[category][action].count > 0){
            $(`#${id} .count`).css('display','inline-block');
            $(`#${id} .special`).css('display','block');
            $(`#${id} .on`).css('display','block');
            $(`#${id} .off`).css('display','block');
        }
    }
    if ($('#popper').data('id') === id){
        actionDesc($('#popper'),c_action,global[category][action],false,category,action);
    }
}

export function payCosts(c_action, costs){
    costs = costs || adjustCosts(c_action);
    // Use the action’s supply zone when regional storage is active.
    const pool = supplyPool(supplyOf(c_action));
    if (checkCosts(costs, pool)){
        Object.keys(costs).forEach(function (res){
            if (global.prestige.hasOwnProperty(res)){
                let cost = costs[res]();
                if (res === 'Plasmid' && global.race.universe === 'antimatter'){
                    res = 'AntiPlasmid';
                }
                global.prestige[res].count -= cost;
            }
            else if (res === 'Supply'){
                let cost = costs[res]();
                global.portal.purifier.supply -= cost;
            }
            else if (res === 'Species'){
                let cost = costs[res]();
                global.resource[global.race.species].amount -= cost;
                // If the default job does not have enough workers, then the main game loop will deplete some other job
                global.civic[global.civic.d_job].workers = Math.max(0, global.civic[global.civic.d_job].workers - cost);
            }
            else if (res === 'Spent_Fossil'){
                let cost = costs[res]();
                global.resource.Spent_Fossil.amount += cost;
            }
            else if (res !== 'Morale' && res !== 'Army' && res !== 'HellArmy' && res !== 'Troops' && res !== 'Structs' && res !== 'Bool' && res !== 'Custom'){
                let cost = costs[res]();
                if (partitioned(res)){
                    // Taken out of the pool that was just tested, and the total folded back down
                    // Global costs draw from regional pools, preferring active producers.
                    if (pool === ANYWHERE){
                        drawPools(res, cost);
                    }
                    else {
                        poolMod(res, pool, -cost);
                        syncTotal(res);
                    }
                }
                else {
                    global.resource[res].amount -= cost;
                }
                if (res === 'Knowledge'){
                    global.stats.know += cost;
                }
            }
        });
        return true;
    }
    return false;
}

export function checkAffordable(c_action,max,raw){
    if (c_action.cost){
        let cost = raw ? c_action.cost : adjustCosts(c_action);
        if (max){
            // "Could this ever be afforded" — a question about storage rather than stock, but still
            // about the storage of the world that would be paying.
            return checkMaxCosts(cost, supplyPool(supplyOf(c_action)));
        }
        else {
            return checkCosts(cost, supplyPool(supplyOf(c_action)));
        }
    }
    return true;
}

export function templeCount(zig){
    if (!zig && global.city['temple']){
        let count = global.city.temple.count;
        if (!global.race['cataclysm'] && !global.race['orbit_decayed'] && !global.race['lone_survivor'] && !global.race['warlord']){
            if (global.race['wish'] && global.race['wishStats'] && global.race.wishStats.temple){
                count++;
            }
            if (global.genes.hasOwnProperty('ancients') && global.genes.ancients >= 6){
                count++;
            }
        }
        return count;
    }
    else if (zig && global.space['ziggurat']){
        let count = global.space.ziggurat.count;
        if (!global.race['lone_survivor'] && !global.race['warlord']){
            if (global.race['wish'] && global.race['wishStats'] && global.race.wishStats.zigg){
                count++;
            }
            if (global.genes.hasOwnProperty('ancients') && global.genes.ancients >= 7){
                count++;
            }
        }
        return count;
    }
    return 0;
} 

// Whether a cost could ever be met.
function checkMaxCosts(costs, pool){
    var test = true;
    Object.keys(costs).forEach(function (res){
        if (res === 'Custom'){
            // Do Nothing
        }
        else if (res === 'Structs'){
            if (!checkStructs(costs[res]())){
                test = false;
                return;
            }
        }
        else if (global.prestige.hasOwnProperty(res)){
            let oRes = res;
            if (res === 'Plasmid' && global.race.universe === 'antimatter'){
                res = 'AntiPlasmid';
            }
            if (global.prestige[res].count < Number(costs[oRes]())){
                test = false;
                return;
            }
        }
        else if (res === 'Bool'){
            if (!costs[res]()){
                test = false;
                return;
            }
        }
        else if (res === 'Morale'){
            if (global.city.morale.current < Number(costs[res]())){
                test = false;
                return;
            }
        }
        else if (res === 'Army'){
            if (armyRating(global.civic.garrison.raid,'army') < Number(costs[res]())){
                test = false;
                return;
            }
        }
        else if (res === 'HellArmy'){
            if (typeof global.portal['fortress'] === 'undefined' || global.portal.fortress.garrison - (global.portal.fortress.patrols * global.portal.fortress.patrol_size) < Number(costs[res]())){
                test = false;
                return;
            }
        }
        else if (res === 'Troops'){
            if (garrisonSize() < Number(costs[res]())){
                test = false;
                return;
            }
        }
        else if (res === 'Supply'){
            if (!global.portal.hasOwnProperty('purifier') || global.portal.purifier.sup_max < Number(costs[res]())){
                test = false;
                return;
            }
        }
        else if (res === 'Spent_Fossil'){
            if(fossilCount() - global.resource.Spent_Fossil.amount < Number(costs[res]())){
                test = false;
                return;
            }
        }
        else {
            var testCost = Number(costs[res]()) || 0;
            let f_res = res === 'Species' ? global.race.species : res;
            let cap = Number(poolCap(f_res, pool));
            if ((!global.resource[f_res].display && testCost > 0) || (cap >= 0 && testCost > cap)){
                test = false;
                return;
            }
        }
    });
    return test;
}

// An omitted pool checks civilisation-wide capacity.
export function checkCosts(costs, pool){
    var test = true;
    Object.keys(costs).forEach(function (res){
        if (res === 'Custom'){
            let custom = costs[res]();
            if (!custom.met){
                test = false;
                return;
            }
        }
        else if (res === 'Structs'){
            if (!checkStructs(costs[res]())){
                test = false;
                return;
            }
        }
        else if (global.prestige.hasOwnProperty(res)){
            let oRes = res;
            if (res === 'Plasmid' && global.race.universe === 'antimatter'){
                res = 'AntiPlasmid';
            }
            if (global.prestige[res].count < Number(costs[oRes]())){
                test = false;
                return;
            }
        }
        else if (res === 'Bool'){
            if (!costs[res]()){
                test = false;
                return;
            }
        }
        else if (res === 'Morale'){
            if (global.city.morale.current < Number(costs[res]())){
                test = false;
                return;
            }
        }
        else if (res === 'Army'){
            if (armyRating(global.civic.garrison.raid,'army') < Number(costs[res]())){
                test = false;
                return;
            }
        }
        else if (res === 'HellArmy'){
            if (typeof global.portal['fortress'] === 'undefined' || global.portal.fortress.garrison - (global.portal.fortress.patrols * global.portal.fortress.patrol_size) < Number(costs[res]())){
                test = false;
                return;
            }
        }
        else if (res === 'Troops'){
            if (garrisonSize() < Number(costs[res]())){
                test = false;
                return;
            }
        }
        else if (res === 'Supply'){
            if (!global.portal.hasOwnProperty('purifier') || global.portal.purifier.supply < Number(costs[res]())){
                test = false;
                return;
            }
        }
        else if (res === 'Spent_Fossil'){
            if(fossilCount() - global.resource.Spent_Fossil.amount < Number(costs[res]())){
                test = false;
                return;
            }
        }
        else {
            var testCost = Number(costs[res]()) || 0;
            if (testCost === 0){
                return;
            }
            let f_res = res === 'Species' ? global.race.species : res;
            // What is on hand where it is needed. With no pool named, or with the resource not one
            // that is split, that is simply everything there is.
            let have = pool && partitioned(f_res) ? regAmount(f_res, pool) : Number(global.resource[f_res].amount);
            let room = pool && partitioned(f_res) ? regMax(f_res, pool) : global.resource[f_res].max;
            if (testCost > have || (room >= 0 && testCost > room)){
                test = false;
                return;
            }
        }
    });
    return test;
}

function checkStructs(structs){
    let test = true;
    Object.keys(structs).forEach(function (region){
        if (global.hasOwnProperty(region)){
            Object.keys(structs[region]).forEach(function (struct){
                if (global[region].hasOwnProperty(struct)){
                    if (global[region][struct].count < Math.ceil(structs[region][struct].count / hugeScale(1))){
                        test = false;
                        return;
                    }
                    if (structs[region][struct].hasOwnProperty('on')){
                        let num_on;
                        if (structs[region][struct].hasOwnProperty('s')){
                            const sector = structs[region][struct].s;
                            num_on = getStructNumActive(actions[region][sector][struct]);
                        } else {
                            num_on = getStructNumActive(actions[region][struct]);
                        }
                        if (num_on < Math.ceil(structs[region][struct].on / hugeScale(1))){
                            test = false;
                            return;
                        }
                    }
                }
                else {
                    test = false;
                    return;
                }
            });
        }
        else {
            test = false;
            return;
        }
    });
    return test;
}

function conceal_adjust(mana){
    if (global.tech['nexus'] && global.tech['roguemagic'] && global.tech.roguemagic >= 7){
        mana *= 0.96 ** global.tech.nexus;
    }
    return mana;
}

function dirt_adjust(creep){
    let dirtVal = govActive('dirty_jobs',0);
    if (dirtVal){
        creep -= dirtVal;
    }
    return creep;
}

function challengeGeneHeader(){
    let challenge = $(`<div class="challenge"></div>`);
    $('#evolution').append(challenge);
    challenge.append($(`<div class="divider has-text-warning"><h2 class="has-text-danger">${loc('evo_challenge_genes')}</h2></div>`));
    challenge.append($(`<div class="has-text-advanced">${loc('evo_challenge_genes_desc')}</div>`));
    if (global.genes['challenge'] && global.genes['challenge'] >= 2){
        challenge.append($(`<div class="has-text-advanced">${loc('evo_challenge_genes_mastery')}</div>`));
    }
}

function challengeActionHeader(){
    let challenge = $(`<div class="challenge"></div>`);
    $('#evolution').append(challenge);
    challenge.append($(`<div class="divider has-text-warning"><h2 class="has-text-danger">${loc('evo_challenge_run')}</h2></div>`));
    challenge.append($(`<div class="has-text-advanced">${loc('evo_challenge_run_desc')}</div>`));
}

function scenarioActionHeader(){
    let challenge = $(`<div class="challenge"></div>`);
    $('#evolution').append(challenge);
    challenge.append($(`<div class="divider has-text-warning"><h2 class="has-text-danger">${loc('evo_scenario')}</h2></div>`));
    challenge.append($(`<div class="has-text-advanced">${loc('evo_scenario_desc')}</div>`));
}

function exitSimulation(){
    let challenge = $(`<div id="simSection" class="challenge"></div>`);
    $('#evolution').append(challenge);
    challenge.append($(`<div class="divider has-text-warning"><h2 class="has-text-danger">${loc('evo_challenge_simulation')}</h2></div>`));
    challenge.append($(`<div class="has-text-advanced">${loc('evo_challenge_simulation_desc')}</div>`));
    challenge.append($(`<button class="button simButton" @click="exitsim()">${loc(`evo_challenge_end_sim`)}</button>`));

    vBind({
        el: '#simSection',
        data: {},
        methods: {
            exitsim(){
                exitSim();
            }
        }
    });
}

function configSimulation(){
    let challenge = $(`<div id="simSection" class="challenge"></div>`);
    $('#evolution').append(challenge);
    challenge.append($(`<div class="divider has-text-warning"><h2 class="has-text-danger">${loc('evo_challenge_simulation')}</h2></div>`));
    challenge.append($(`<div class="has-text-advanced">${loc('evo_challenge_simulation_desc')}</div>`));

    let config = $($(`<div class="configList"></div>`));
    challenge.append(config);

    if (!global.race['simConfig']){
        global.race['simConfig'] = {};
    }
    ['Plasmid','AntiPlasmid','Phage','Dark','Harmony','AICore','Artifact','Blood_Stone'].forEach(function (res){
        global.race.simConfig[res] = global.race.simConfig[res] || 0;
        config.append($(`<div><span class="has-text-warning">${loc(`resource_${res}_name`)}</span><input type="number" min="0" class="input" v-model="${res}"></div>`));
    });

    vBind({
        el: '#simSection',
        data: global.race.simConfig
    });
}

function drawModal(c_action,type){
    let title = typeof c_action.title === 'string' ? c_action.title : c_action.title();
    $('#modalBox').append($(`<p id="modalBoxTitle" class="has-text-warning modalTitle">${title}</p>`));

    var body = $('<div id="specialModal" class="modalBody"></div>');
    $('#modalBox').append(body);

    switch(type){
        case 'smelter':
        case 'hell_smelter':
        case 'stellar_forge':
        case 'hell_forge':
        case 'demon_forge':
        case 'sacred_smelter':
        case 'geothermal':
        case 'ore_refinery':
        case 'core_forge':
        case 'rocket_engine':
        case 'smelter_perk':
            loadIndustry('smelter',body);
            break;
        case 'factory':
        case 'red_factory':
        case 'int_factory':
        case 'tau_factory':
        case 'hell_factory':
        case 'under_factory':
        case 'crater_factory':
        case 'industrial_complex':
            loadIndustry('factory',body);
            break;
        case 'star_dock':
            starDockModal(body);
            break;
        case 'mining_droid':
            loadIndustry('droid',body);
            break;
        case 'g_factory':
        case 'twisted_lab':
            loadIndustry('graphene',body);
            break;
        case 'refueling_station':
            loadIndustry('refuel_graphene',body);
            break;
        case 'freighter':
        case 'super_freighter':
            galacticTrade(body);
            break;
        case 'pylon':
            loadIndustry('pylon',body);
            break;
        case 'rock_quarry':
        case 'under_mine':
            loadIndustry('rock_quarry',body);
            break;
        case 'mineshaft':
            loadIndustry('mineshaft', body);
            break
        case 'woodcutter':
            loadIndustry('woodcutter', body);
            break;
        case 'thruster_fuel':
            loadIndustry('thruster_fuel', body);
            break;
        case 'titan_mine':
            loadIndustry('titan_mine',body);
            break;
        case 'metalworks':
            loadIndustry('metalworks',body);
            break;
        case 'mining_ship':
            loadIndustry('mining_ship',body);
            break;
        case 'alien_space_station':
            loadIndustry('alien_space_station',body);
            break;
        case 'nanite_factory':
            loadIndustry('nanite_factory',body);
            break;
        case 'alien_outpost':
            loadIndustry('replicator',body);
            break;
        case 'mech_station':
            loadIndustry('mech_station',body);
            break;
        case 'aberrant_herbivores':
        case 'aberrant_carnivores':
        case 'aberrant_scavengers':
            fightLogModal(type,body);
            break;
    }
}

function starDockModal(modal){
    if (global.tech['genesis'] < 4){
        let warn = $(`<div><span class="has-text-warning">${loc('stardock_warn')}</span></div>`);
        modal.append(warn);
        return;
    }

    let dock = $(`<div id="starDock" class="actionSpace"></div>`);
    modal.append(dock);

    let c_action = actions.starDock.probes;
    setAction(c_action,'starDock','probes');

    if (global.tech['geck'] && global.stats.achieve['lamentis'] && global.stats.achieve.lamentis.l >= 5){
        let c_action = actions.starDock.geck;
        setAction(c_action,'starDock','geck');
    }

    if (global.tech['genesis'] >= 5){
        let c_action = actions.starDock.seeder;
        setAction(c_action,'starDock','seeder');
    }

    if (global.tech['genesis'] === 6){
        let c_action = actions.starDock.prep_ship;
        setAction(c_action,'starDock','prep_ship');
    }

    if (global.tech['genesis'] >= 7){
        let c_action = actions.starDock.launch_ship;
        setAction(c_action,'starDock','launch_ship');
    }
}

export function orbitDecayed(){
    if (global.race['orbit_decay'] && global.stats.hasOwnProperty('days') && global.stats.days >= global.race['orbit_decay'] && !global.race['orbit_decayed']){
        global.race['orbit_decayed'] = true;

        if (global.race['tidal_decay']){
            messageQueue(loc('planet_kamikaze_msg'),'info',false,['progress']);
        }
        else {
            messageQueue(loc('evo_challenge_orbit_decayed_msg',[races[global.race.species].home]),'info',false,['progress']);
        }

        refundUnderground();

        if (global.race.universe === 'magic'){
            if (global.city['pylon']){
                global.space['pylon'] = { count: Math.ceil(global.city.pylon.count / 2) };
            }
            cancelRituals();
        }

        Object.keys(actions.city).forEach(function (k){
            if (global.city.hasOwnProperty(k) && global.city[k].hasOwnProperty('count')){
                if (global.race['hooved']){
                    if (actions.city[k].cost.hasOwnProperty('Horseshoe')){
                        global.race['shoecnt'] -= actions.city[k].cost.Horseshoe() * global.city[k].count;
                    }
                }
                global.city[k].count = 0;
                if (global.city[k].hasOwnProperty('on')){
                    global.city[k].on = 0;
                }
            }
        });

        if (global.race['hooved'] && global.race['shoecnt'] < 5){
            global.race.shoecnt = 5;
        }
        if (global.resource.Zen.display){
            global.resource.Zen.display = false;
        }
        if (global.resource.Slave.display){
            global.resource.Slave.display = false;
            global.resource.Slave.amount = 0;
            removeTask('slave');
            console.log('remove slave task called');
            defineGovernor();
        }
        if (global.race['deconstructor']){
            nf_resources.forEach(function (res){
                global.city.nanite_factory[res] = 0;
            });
        }
        Object.keys(global.resource).forEach(function (res){
            if (global.resource[res].hasOwnProperty('trade')){
                global.resource[res].trade = 0;
            }
        });

        global.space['red_university'] = { count: 0 };

        Object.keys(actions.space.spc_moon).forEach(function (k){
            if (global.space.hasOwnProperty(k) && global.space[k].hasOwnProperty('count')){
                global.space[k].count = 0;
                if (global.space[k].hasOwnProperty('on')){
                    global.space[k].on = 0;
                }
            }
        });

        Object.keys(job_data).forEach(function (job){
            if (job !== 'colonist'){
                global.civic[job].workers = 0;
                global.civic[job].assigned = 0;
            }
        });

        ['bolognium_ship','scout_ship','corvette_ship','frigate_ship','cruiser_ship','dreadnought','freighter','super_freighter','armed_miner','scavenger'].forEach(function(ship){
            if (global.galaxy[ship]){
                global.galaxy[ship].on = 0;
            }
        });
        if (global.portal['transport']){
            global.portal.transport.on = 0;
        }

        ['forager','farmer','lumberjack','quarry_worker'].forEach(function (job){
            global.civic[job].display = false;
        });

        if (global.civic.hunter.display){
            global.civic.d_job = 'hunter';
        }
        else {
            global.civic.d_job = 'unemployed';
        }

        for (let building of Object.values(global.race.purgatory.city)){
            if (building.hasOwnProperty('count')){
                building.count = 0;
            }
            if (building.hasOwnProperty('on')){
                building.on = 0;
            }
        }
        if (global.queue.hasOwnProperty('queue')){
            for (let i = global.queue.queue.length-1; i >= 0; i--){
                let item = global.queue.queue[i];
                if (item.action === 'city' || (item.action === 'space' && actions.space.spc_moon[item.type])){
                    global.queue.queue.splice(i,1);
                }
            }
        }

        if (global.arpa['sequence']){
            global.arpa.sequence.on = false;
            global.arpa.sequence.boost = false;
        }

        global.city.calendar.moon = 0;
        document.getElementById('moon').removeAttribute('class');
        $('#moon').addClass('moon wi wi-moon-new');

        global.settings.spaceTabs = 1;
        global.settings.space.moon = false;
        global.settings.showCity = false;

        clearElement($(`#infoTimer`));

        renderSpace();
    }
}

export function evoProgress(){
    clearElement($('#evolution .evolving'),true);
    let progress = $(`<div class="evolving"><progress class="progress" value="${global.evolution.final}" max="100">${global.evolution.final}%</progress></div>`);
    $('#evolution').append(progress);
}

export function wardenLabel(){
    if (global.race.universe === 'magic'){
        return loc('city_wizard_tower_title');
    }
    else {
        return global.race['evil'] ? loc('city_babel_title') : loc('city_wardenclyffe');
    }
}

function basicHousingLabel(){
    let halloween = eventActive('halloween');
    if (halloween.active){
        return loc(`events_halloween_basic_house`);
    }

    switch (global.race.species){
        case 'orc':
            return loc('city_basic_housing_orc_title');
        case 'wolven':
            return loc('city_basic_housing_wolven_title');
        case 'sporgar':
            return loc('city_basic_housing_sporgar_title');
        case 'dracnid':
            return loc('city_basic_housing_title7');
        case 'balorg':
            return loc('city_basic_housing_title7');
        case 'imp':
            return loc('city_basic_housing_title8');
        case 'seraph':
            return loc('city_basic_housing_seraph_title');
        case 'unicorn':
            return loc('city_basic_housing_unicorn_title');
    }

    switch (global.race.maintype || races[global.race.species].type){
        case 'avian':
            return loc('city_basic_housing_nest_title');
        case 'plant':
            return loc('city_basic_housing_entish_title');
        case 'sand':
            return loc('city_basic_housing_sand_title');
        case 'polar':
            return loc('city_basic_housing_polar_title');
        case 'eldritch':
            return loc('city_basic_housing_eldritch_title');
    }

    return global.city.ptrait.includes('trashed') ? loc('city_basic_housing_trash_title') : loc('city_basic_housing_title');
}

function mediumHousingLabel(){
    let halloween = eventActive('halloween');
    if (halloween.active){
        return loc(`events_halloween_medium_house`);
    }

    if (global.race['iceage']){
        return loc('underground_stone_house');
    }

    switch (global.race.species){
        case 'sporgar':
            return loc('city_cottage_title2');
        case 'balorg':
            return loc('city_cottage_title3');
        case 'imp':
            return loc('city_basic_housing_title7');
        case 'seraph':
            return loc('city_cottage_title4');
        case 'unicorn':
            return loc('city_cottage_title5');
        case 'dracnid':
            return loc('city_cottage_title7');
    }

    switch (global.race.maintype || races[global.race.species].type){
        case 'avian':
            return loc('city_cottage_title6');
        case 'eldritch':
            return loc('city_cottage_title8');
    }

    return loc('city_cottage_title1');
}

function largeHousingLabel(basic){
    let halloween = eventActive('halloween');
    if (halloween.active){
        return loc(`events_halloween_large_house`);
    }

    if (!basic && govActive('extravagant',0)){
        return loc(`city_mansion`);
    }

    switch (global.race.species){
        case 'sporgar':
            return loc('city_apartment_title2');
    }

    switch (global.race.maintype || races[global.race.species].type){
        case 'avian':
            return loc('city_apartment_title5');
        case 'sand':
            return loc('city_apartment_title6');
        case 'demonic':
            return loc('city_apartment_title3');
        case 'angelic':
            return loc('city_apartment_title4');
        case 'giant':
            return loc('city_apartment_title7');
        case 'eldritch':
            return loc('city_apartment_title8');
    }

    return loc('city_apartment_title1');
}

export function housingLabel(type,flag){
    switch (type){
        case 'small':
            return basicHousingLabel();
        case 'medium':
            return mediumHousingLabel();
        case 'large':
            return largeHousingLabel(flag);
    }
}

export function structName(type){
    let halloween = eventActive('halloween');

    switch (type){
        case 'casino':
        {
            return halloween.active ? loc(`events_halloween_casino`) : (global.race['warlord'] ? loc(`portal_casino`) : loc(`city_casino`));
        }
        case 'farm':
        {
            return halloween.active ? loc(`events_halloween_farm`) : loc(`city_farm`);
        }
        case 'dormitory':
        {
            return halloween.active ? loc(`events_halloween_dorm`) : loc(`galaxy_dormitory`);
        }
        case 'mine':
        {
            return halloween.active ? loc(`events_halloween_mine`) : loc('city_mine');
        }
        case 'red_mine':
        {
            return global.tech['resettle'] || global.tech['shadow'] ? loc('space_mine',[planetName().red]) : (halloween.active ? loc(`events_halloween_mine`) : loc('city_mine'));
        }
        case 'titan_mine':
        {
            return global.tech['resettle'] || global.tech['shadow']  ? loc('space_mine',[planetName().titan]) : (halloween.active ? loc(`events_halloween_mine`) : loc('city_mine'));
        }
        case 'mercury_mine':
        {
            return loc('space_mine',[planetName().hell]);
        }
        case 'coal_mine':
        {
            return halloween.active ? loc(`events_halloween_coal_mine`) : loc('city_coal_mine');
        }
        case 'lumberyard':
        {
            return halloween.active ? loc(`events_halloween_lumberyard`) : loc('city_lumber_yard');
        }
        case 'sawmill':
        {
            return halloween.active ? loc(`events_halloween_sawmill`) : loc('city_sawmill');
        }
        case 'hospital':
        {
            return halloween.active ? loc(`events_halloween_hospital`) : loc('city_hospital');
        }
        case 'windmill':
        {
            return halloween.active ? loc(`events_halloween_windmill`) : loc('city_mill_title2');
        }
        case 'factory':
        {
            return halloween.active ? loc(`events_halloween_factory`) : loc('city_factory');
        }
        case 'storage_yard':
        {
            return halloween.active ? loc(`events_halloween_storage_yard`) : loc('city_storage_yard');
        }
        case 'temple':
        {
            return halloween.active ? loc(`events_halloween_temple`) : (global.race.universe === 'evil' && global.civic.govern.type != 'theocracy' ? loc('city_propaganda') : loc('city_temple'));
        }
        case 'surface_farm':
        {
            return global.race['artifical'] ? loc('server_farm') : loc('surface_farm');
        }
    }
    return loc(type);
}

export function updateQueueNames(both, items){
    if (global.tech['queue'] && global.queue.display){
        for (let i=0; i<global.queue.queue.length; i++){
            let currItem = global.queue.queue[i];
            if (!items || items.indexOf(currItem.id) > -1){
                if (spaceSectors.includes(currItem.action)){
                    let scan = true; Object.keys(actions[currItem.action]).forEach(function (region){
                        if (actions[currItem.action][region][currItem.type] && scan){
                            global.queue.queue[i].label = 
                                typeof actions[currItem.action][region][currItem.type].title === 'string' ? 
                                actions[currItem.action][region][currItem.type].title : 
                                actions[currItem.action][region][currItem.type].title();
                            scan = false;
                        }
                    });
                }
                else if (actions[currItem.action]?.[currItem.type]){
                    global.queue.queue[i].label = 
                        typeof actions[currItem.action][currItem.type].title === 'string' ? 
                        actions[currItem.action][currItem.type].title : 
                        actions[currItem.action][currItem.type].title();
                }
            }
        }
    }
    if (both && global.tech['r_queue'] && global.r_queue.display){
        for (let i=0; i<global.r_queue.queue.length; i++){
            global.r_queue.queue[i].label = 
                typeof actions.tech[global.r_queue.queue[i].type].title === 'string' ? 
                actions.tech[global.r_queue.queue[i].type].title : 
                actions.tech[global.r_queue.queue[i].type].title();
        }
    }
}

export function initStruct(c_action){
    let path = c_action.struct().p;
    if (!global[path[1]].hasOwnProperty(path[0])){
        global[path[1]][path[0]] = deepClone(c_action.struct().d);
    }
}

function evoExtraState(race){
    if ((race === 'synth' || (race === 'custom' && global.custom.race0.traits.includes('imitation')) || (race === 'hybrid' && global.custom.race1.traits.includes('imitation'))) && Object.keys(global.stats.synth).length > 1){
        global.race['evoFinalMenu'] = race;
        drawEvolution();
        return true;
    }
    else {
        global.race.species = race;
        sentience();
    }
}

function sentience(){
    if (global.race['simulation']){
        simulation();
    }
    if (global['sim']){
        global.settings.showGenetics = true;
        global.settings.arpa.physics = false;
        global.settings.arpa.crispr = true;
        global.settings.arpa.arpaTabs = 2;
    }

    if (global.resource.hasOwnProperty('RNA')){
        global.resource.RNA.display = false;
    }
    if (global.resource.hasOwnProperty('DNA')){
        global.resource.DNA.display = false;
    }

    if (global.race.species === 'junker' || global.race.species === 'sludge' || global.race.species === 'ultra_sludge'){
        setJType();
    }
    if (global.race.species !== 'junker'){
        delete global.race['junker'];
    }
    if (global.race.species !== 'sludge'){
        delete global.race['sludge'];
    }
    if (global.race.species !== 'ultra_sludge'){
        delete global.race['ultra_sludge'];
    }

    var evolve_actions = ['rna','dna','membrane','organelles','nucleus','eukaryotic_cell','mitochondria'];
    for (var i = 0; i < evolve_actions.length; i++) {
        if (global.race[evolve_actions[i]]){
            clearElement($('#'+actions.evolution[evolve_actions[i]].id),true);
            clearPopper(actions.evolution[evolve_actions[i]].id);
        }
    }

    if (global.race['warlord']){
        let trait = races[global.race.species].fanaticism;
        global.race['absorbed'] = [global.race.species];
        global.race['origin'] = global.race.species;
        global.race.species = 'hellspawn';
        if (trait === 'kindling_kindred'){ trait = 'iron_wood'; }
        setTraitRank(trait, { set: 0.5 });
    }
    else {
        let typeList = global.stats.achieve['godslayer'] && races[global.race.species].type === 'hybrid' ? races[global.race.species].hybrid : [races[global.race.species].type];
        typeList.forEach(function(type){
            Object.keys(genus_def[type].traits).forEach(function (trait) {
                let mainspec = global.tech[`evo_${type}`] >= 2 ? true : false;
                if (mainspec){
                    global.race['maintype'] = type;
                    setTraitRank(trait,{ set: genus_def[type].traits[trait] });
                    if (global.stats.achieve['pathfinder'] && global.stats.achieve.pathfinder.l >= 4){
                        setTraitRank(trait, { by: 0.25 });
                    }
                }
                else {
                    setTraitRank(trait,{ set: genus_def[type].traits[trait] });
                    setTraitRank(trait, {down:true});
                }
            });
        });

        Object.keys(races[global.race.species].traits).forEach(function (trait) {
            setTraitRank(trait,{ set: races[global.race.species].traits[trait] });
        });

        if (global.race['evil'] && global.race['maintype'] && global.race.maintype === 'angelic'){
            delete global.race['evil'];
        }

        if (global.race['imitation'] && global.race['srace']){
            setImitation(false);
        }
    }
    if(!global.race.inactiveTraits){
        global.race.inactiveTraits = {};
    }
    combineTraits();

    Object.keys(global.tech).forEach(function (tech){
        if (tech.substring(0,4) === 'evo_'){
            delete global.tech[tech];
        }
    });
    delete global.tech['evo'];
    global.evolution = {};

    if (global.race['ocular_power']){
        global.settings.showWish = true;
        global.race['ocularPowerConfig'] = {
            d: false, p: false, w: false, t: false, f: false, c: false, ds: 0
        };
        renderSupernatural();
    }

    if (global.race['deep_power']){
        global.settings.showWish = true;
        global.race['deepPowerConfig'] = {
            global: 50,
            crafting: 50,
            trade: 20,
            combat: 0
        }
        renderSupernatural();
    }

    const date = new Date();
    if (!global.settings.boring && date.getMonth() === 11 && date.getDate() >= 17){
        if (global.race.species === 'elven'){
            setTraitRank('slaver',{ set: 1.33 });
            setTraitRank('resourceful',{ set: 0.5 });
            setTraitRank('small',{ set: 0.25 });
        }
        else if (global.race.species === 'capybara'){
            setTraitRank('beast_of_burden',{ set: 1 });
            setTraitRank('pack_rat',{ set: 0.5 });
            setTraitRank('musical',{ set: 0.25 });
        }
        else if (global.race.species === 'centaur'){
            setTraitRank('beast_of_burden',{ set: 1 });
            setTraitRank('curious',{ set: 0.5 });
            setTraitRank('blissful',{ set: 0.25 });
        }
        else if (global.race.species === 'wendigo'){
            setTraitRank('immoral',{ set: 1.67 });
            setTraitRank('cannibalize',{ set: 0.5 });
            setTraitRank('claws',{ set: 0.25 });
        }
        else if (global.race.species === 'yeti'){
            setTraitRank('scavenger',{ set: 1.67 });
            setTraitRank('regenerative',{ set: 0.5 });
            setTraitRank('musical',{ set: 0.25 });
        }
        else if (global.race.species === 'entish'){
            setTraitRank('photosynth',{ set: 1.67 });
            setTraitRank('optimistic',{ set: 0.5 });
            setTraitRank('armored',{ set: 0.25 });
        }
    }

    const easter = eventActive('easter');
    if (global.race.species === 'wolven' && easter.active){
        setTraitRank('hyper',{ set: 1 });
        setTraitRank('fast_growth',{ set: 1 });
        setTraitRank('rainbow',{ set: 1 });
        setTraitRank('optimistic',{ set: 1 });
    }
    else if (global.race.species === 'vulpine' && easter.active){
        setTraitRank('cannibalize',{ set: 1.33 });
        setTraitRank('rage',{ set: 1 });
        setTraitRank('blood_thirst',{ set: 1 });
        setTraitRank('sticky',{ set: 1 });
    }

    const hallowed = getHalloween();
    if (global.race.species === 'unicorn' && hallowed.active){
        setTraitRank('gloomy',{ set: 1 });
        setTraitRank('darkness',{ set: 1 });
        delete global.race['rainbow'];
    }
    else if (global.race.species === 'human' && hallowed.active){
        setTraitRank('anthropophagite',{ set: 1 });
        setTraitRank('cannibalize',{ set: 1.33 });
        setTraitRank('infectious',{ set: 1.67 });
    }
    else if (global.race.species === 'tortoisan' && hallowed.active){   
        setTraitRank('hyper',{ set: 0.25 });
        setTraitRank('swift',{ set: 0.5 });
        setTraitRank('infiltrator',{ set: 1 });
        delete global.race['slow'];
    }

    if (global.race['no_crispr'] || global.race['badgenes']){
        let repeat = global.race['badgenes'] ? 3 : 1;
        for (let j=0; j<repeat; j++){
            for (let i=0; i<10; i++){
                let trait = neg_roll_traits[Math.rand(0,neg_roll_traits.length)];
                if (global.race[trait]){
                    if (global.race[trait] == 0.25){
                        continue;
                    }
                    setTraitRank(trait,{down:true});
                    if (j === 0 && global.race['badgenes']){
                        setTraitRank(trait,{down:true});
                    }
                    break;
                }
                else if ((global.race['smart'] && trait === 'dumb')) {
                    continue;
                }
                if (!global.race[trait]){
                    let rank = 1;
                    if (global.race['badgenes']){
                        rank = j === 0 ? 0.5 : 1.33;
                    }
                    global.race[trait] = rank;
                    break;
                }
            }
        }
    }

    if (global.race.universe === 'evil'){
        if (global.race['evil']){
            delete global.race['evil'];
        }
        else if (races[global.race.species].type !== 'angelic'){
            global.race['evil'] = 1;
        }
    }
    else if (global.race.universe === 'antimatter' && (!global.stats.feat['annihilation'] || global.stats.feat['annihilation'] < alevel())){
        global.race['amexplode'] = 1;
    }

    if (global.race['unified']){
        global.tech['world_control'] = 1;
        global.tech['unify'] = 2;
    }

    if (global.race['orbit_decay']){
        global.race['orbit_decay'] = 5000;

        popover(`infoTimer`, function(){
            return global.race['orbit_decayed'] ? '' : loc('evo_challenge_orbit_decay_impact',[global.race['orbit_decay'] - global.stats.days]);
        },
        {
            elm: `#infoTimer`,
            classes: `has-background-light has-text-dark`
        });
    }

    clearElement($('#resources'));
    defineResources();
    if (!global.race['kindling_kindred'] && !global.race['smoldering']){
        global.resource.Lumber.display = true;
    }
    else {
        global.resource.Stone.display = true;
    }
    registerTech('club');

    global.city.calendar.day = 0;

    var city_actions = global.race['kindling_kindred'] || global.race['smoldering'] ? ['food','stone'] : ['food','lumber','stone'];
    if (global.race['smoldering']){
        city_actions.push('chrysotile');
    }
    if (global.race['evil'] && !global.race['kindling_kindred'] && !global.race['smoldering']){
        global.city['slaughter'] = 1;
        city_actions = ['slaughter'];
    }
    for (var i = 0; i < city_actions.length; i++) {
        if (global.city[city_actions[i]]){
            addAction('city',city_actions[i]);
        }
    }

    if (global.race.species === 'custom' && global.custom.hasOwnProperty('race0')){
        global.race['untapped'] = (1 / genomeScale) * calcGenomeScore({
            name: global.custom.race0.name,
            desc(){ return global.custom.race0.desc; },
            entity: global.custom.race0.entity,
            home: global.custom.race0.home,
            red: global.custom.race0.red,
            hell: global.custom.race0.hell,
            gas: global.custom.race0.gas,
            gas_moon: global.custom.race0.gas_moon,
            dwarf: global.custom.race0.dwarf,
            genes: 0,
            genus: global.custom.race0.genus,
            traitlist: global.custom.race0.traits,
            ranks: global.custom.race0?.ranks || {} 
        });
    }

    if (global.race.species === 'hybrid' && global.custom.hasOwnProperty('race1')){
        global.race['untapped'] = (1 / genomeScale) * calcGenomeScore({
            name: global.custom.race1.name,
            desc(){ return global.custom.race1.desc; },
            entity: global.custom.race1.entity,
            home: global.custom.race1.home,
            red: global.custom.race1.red,
            hell: global.custom.race1.hell,
            gas: global.custom.race1.gas,
            gas_moon: global.custom.race1.gas_moon,
            dwarf: global.custom.race1.dwarf,
            genes: 0,
            genus: global.custom.race1.genus,
            hybrid: global.custom.race1.hybrid,
            traitlist: global.custom.race1.traits,
            ranks: global.custom.race1?.ranks || {} 
        });
    }

    if (global.race.unfathomable){
        global.city['surfaceDwellers'] = [];
        while (global.city.surfaceDwellers.length < traits.unfathomable.vars()[0]){
            global.city.surfaceDwellers.push(basicRace(global.city.surfaceDwellers));
        }
    }

    global.settings.civTabs = 1;
    global.settings.showEvolve = false;
    global.settings.showCiv = true;
    global.settings.showCity = true;

    global.civic.govern.type = 'anarchy';
    global.civic.govern.rev = 0;
    global.civic.govern.fr = 0;
    
    if (global.genes['queue']){
        global.tech['queue'] = 1;
        global.tech['r_queue'] = 1;
        global.queue.display = true;
        global.r_queue.display = true;
        if (!global.settings.msgFilters.queue.unlocked){
            global.settings.msgFilters.queue.unlocked = true;
            global.settings.msgFilters.queue.vis = true;
        }
        if (!global.settings.msgFilters.building_queue.unlocked){
            global.settings.msgFilters.building_queue.unlocked = true;
            global.settings.msgFilters.building_queue.vis = true;
            global.settings.msgFilters.research_queue.unlocked = true;
            global.settings.msgFilters.research_queue.vis = true;
        }
        // No need to check for civTab setting because it was set to another tab above
        if (global.settings.tabLoad){
            $(`#resQueue`).removeAttr('style');
        }
    }

// Lay out the strand after finalizing run traits.
    layoutStrand();

    // The Mutation genes hand over a strand: one slot per rank, each answering its own base, in
    // pairs that finish level with each other.
    grantEvolveGenes();

    let civ0name = genCivName();
    global.civic.foreign.gov0['name'] = {
        s0: civ0name.s0,
        s1: civ0name.s1
    };
    let civ1name = genCivName();
    while (civ0name.s0 === civ1name.s0 && civ0name.s1 === civ1name.s1){
        civ1name = genCivName();
    }
    global.civic.foreign.gov1['name'] = {
        s0: civ1name.s0,
        s1: civ1name.s1
    };
    let civ2name = genCivName();
    while ((civ0name.s0 === civ2name.s0 && civ0name.s1 === civ2name.s1) || (civ1name.s0 === civ2name.s0 && civ1name.s1 === civ2name.s1)){
        civ2name = genCivName();
    }
    global.civic.foreign.gov2['name'] = {
        s0: civ2name.s0,
        s1: civ2name.s1
    };

    if (global.race['truepath'] || global.race['lone_survivor']){
        global.civic.foreign.gov0.mil = Math.round(global.civic.foreign.gov0.mil * 1.5);
        global.civic.foreign.gov1.mil = Math.round(global.civic.foreign.gov1.mil * 1.4);
        global.civic.foreign.gov2.mil = Math.round(global.civic.foreign.gov2.mil * 1.25);
    
        global.civic.foreign['gov3'] = {
            unrest: 0,
            hstl: Math.floor(seededRandom(20,40)),
            mil: Math.floor(seededRandom(650,750)),
            eco: Math.floor(seededRandom(250,300)),
            spy: 0,
            esp: 0,
            trn: 0,
            sab: 0,
            act: 'none'
        };

        let civAltName = genCivName(true);
        global.civic.foreign.gov3['name'] = {
            s0: civAltName.s0,
            s1: civAltName.s1
        };

        global.civic.foreign['gov4'] = {
            unrest: 0,
            hstl: 100,
            mil: 300,
            eco: 100,
            spy: 0,
            esp: 0,
            trn: 0,
            sab: 0,
            act: 'none'
        };

        let civAltName2 = genCivName(true);
        while (civAltName2.s1 === civAltName.s1){
            civAltName2 = genCivName(true);
        }
        global.civic.foreign.gov4['name'] = {
            s0: 99,
            s1: civAltName2.s1
        };
    }

    if (global.race['cataclysm']){
        messageQueue(loc('cataclysm_sentience',[races[global.race.species].home,flib('name')]),'info',false,['progress']);
    }
    else if(global.race['iceage']){
        messageQueue(loc('iceage_sentience'),'info',false,['progress']);
    }
    else {
        messageQueue(loc('sentience',[loc('genelab_genus_' + (global.race.maintype || races[global.race.species].type)),races[global.race.species].entity,flib('name')]),'info',false,['progress']);
    }

    if (global.stats.achieve['technophobe'] && global.stats.achieve.technophobe.l >= 1){
        global.resource.Steel.display = true;
        global.resource.Steel.amount = 25;
        if (global.stats.achieve.technophobe.l >= 3){
            if (!global.race['truepath'] && !global.race['lone_survivor'] && !global.race['iceage']){
                global.resource.Soul_Gem.display = true;
            }
            let gems = 1;
            for (let i=1; i<universe_affixes.length; i++){
                if (global.stats.achieve.technophobe[universe_affixes[i]] && global.stats.achieve.technophobe[universe_affixes[i]] >= 5){
                    gems++;
                }
            }
            global.resource.Soul_Gem.amount = gems;
        }
    }

    if (global.race.species === 'tortoisan'){
        let color = Math.floor(seededRandom(100));
        if (color === 99){
            global.race['shell_color'] = 'rainbow';
        }
        else if (color >= 97 && color <= 98){
            global.race['shell_color'] = 'white';
        }
        else if (color >= 93 && color <= 96){
            global.race['shell_color'] = 'red';
        }
        else if (color >= 89 && color <= 92){
            global.race['shell_color'] = 'orange';
        }
        else if (color >= 85 && color <= 88){
            global.race['shell_color'] = 'yellow';
        }
        else if (color >= 75 && color <= 84){
            global.race['shell_color'] = 'purple';
        }
        else if (color >= 65 && color <= 74){
            global.race['shell_color'] = 'blue';
        }
        else {
            global.race['shell_color'] = 'green';
        }
    }

    if (global.race.species === 'vulpine'){
        let color = Math.floor(seededRandom(100));
        if (color >= 85){
            global.race['fox_color'] = 'white';
        }
        else if (color >= 70 && color <= 84){
            global.race['fox_color'] = 'tan';
        }
        else if (color >= 55 && color <= 69){
            global.race['fox_color'] = 'silver';
        }
        else if (color >= 35 && color <= 54){
            global.race['fox_color'] = 'grey';
        }
        else {
            global.race['fox_color'] = 'red';
        }
    }

    if(global.race.species === 'raptor'){
        global.race['raptor_plumage'] = Math.rand(0, 2);
    }
    
    calcPillar(true);

    if (global.blood['aware']){
        global.settings.arpa['blood'] = true;
        global.tech['b_stone'] = 2;
    }

    defineJobs(true);
    commisionGarrison();
    defineGovernment(true);

    if (global.race['shapeshifter']){
        shapeShift(false,true);
    }

    if (global.race['carnivore'] || global.race['soul_eater'] || global.race['unfathomable']){
        global.civic.d_job = 'hunter';
        global.civic.hunter.display = true;
    }
    else if (global.race['forager']){
        global.civic.d_job = 'forager';
        global.civic.forager.display = true;
    }
    else {
        global.civic.d_job = 'unemployed';
        global.civic.unemployed.display = true;
    }

    if (global.race['hooved']){
        global.resource.Horseshoe.display = true;
        global.resource.Horseshoe.amount = 5;
        global.race['shoecnt'] = 5;
    }

    if (global.race['deconstructor']){
        global.resource.Nanite.display = true;
        initStruct(actions.city.nanite_factory); global.city.nanite_factory.count = 1;
        global.settings.showIndustry = true;
    }

    calc_mastery(true);

    if (global.race['truepath'] || global.race['lone_survivor']){
        Object.keys(resource_values).forEach(function(res){
            if (global.resource.hasOwnProperty(res)){
                global.resource[res].value = resource_values[res] * 2;
            }
        });
    }

    altRace(global.race.species,true);

    tagEvent('sentience',{
        'species': global.race.species,
        'challenge': alevel() - 1
    });

    if (global.stats.feat['adept']){
        let rank = checkAdept();
        global.resource.Food.amount += rank * 100;
        global.resource.Stone.max += rank * 60;
        global.resource.Stone.amount += rank * 100;
        if (global.race['smoldering']){
            global.resource.Chrysotile.max += rank * 60;
            global.resource.Chrysotile.amount += rank * 100;
        }
        else {
            global.resource.Lumber.max += rank * 60;
            global.resource.Lumber.amount += rank * 100;
        }
    }

    if(global.race['fasting']){
        global.resource.Food.amount = 0;
    }
    if (global.race['cataclysm']){
        cataclysm();
    }
    else if (global.race['lone_survivor']){
        loneSurvivor();
    }
    else if (global.race['warlord']){
        warlordSetup();
    }
    else if(global.race['iceage']){
        iceAgeStart();
    }
    else if (global.race['artifical']){
        aiStart();
    }

    // Prophetic Blueprint opens the Genetics ARPA tab only.
    if (global.genes['mutation'] && global.genes.mutation >= 5 && !global.settings.showGenetics){
        global.settings.showGenetics = true;
        global.settings.arpa.genetics = true;
        global.settings.arpa.physics = false;
        global.settings.arpa.blood = false;
        global.settings.arpa.arpaTabs = 1;
    }

    if (global.settings.tabLoad){
        drawCity();
        clearElement($(`#r_civics`));
        defineGovernment();
        defineGarrison();
        buildGarrison($('#c_garrison'),false);
        foreignGov();
        defineIndustry();
        initResourceTabs('market');
        initResourceTabs('storage');

        if (tmp_vars.hasOwnProperty('resource')){
            Object.keys(tmp_vars.resource).forEach(function(name){
                let color = tmp_vars.resource[name].color;
                let tradable = tmp_vars.resource[name].tradable;
                let stackable = tmp_vars.resource[name].stackable;
                if (stackable){
                    var market_item = $(`<div id="stack-${name}" class="market-item" v-show="display"></div>`);
                    $('#resStorage').append(market_item);
                    containerItem(`#stack-${name}`,market_item,name,color,true);
                }
                if (tradable){
                    var market_item = $(`<div id="market-${name}" class="market-item" v-show="r.display"></div>`);
                    $('#market').append(market_item);
                    marketItem(`#market-${name}`,market_item,name,color,true);
                }
            });
        }
        tradeSummery();

        arpa('Genetics');
        arpa('Crispr');
        arpa('Blood');
    }
    else {
        loadTab('mTabCivil');
    }

    if (global.queue.hasOwnProperty('queue')){
        global.queue.queue = [];
    }

    if (global.race['slow'] || global.race['hyper'] || global.race.species === 'junker'){
        writeSave();
        if (webWorker.w){
            webWorker.w.terminate();
        }
        window.location.reload();
    }
}

function simulation(){
    if (global.race['simulation']){
        if (!global.hasOwnProperty('sim')){
            global['sim'] = {
                stats: deepClone(global.stats),
                prestige: deepClone(global.prestige),
                genes: deepClone(global.genes),
                blood: deepClone(global.blood),
                pillars: deepClone(global.pillars),
                race: deepClone(global.race)
            };

            global.stats = {
                start: Date.now(),
                days: 0,
                tdays: 0
            };
            setupStats();

            global.genes = { minor: {}, challenge: 1 };
            global.blood = { aware: 1 };
            global.pillars = {};
            delete global.race['ancient_ruins'];
            delete global.race['rapid_mutation'];
            delete global.race['corruption'];
            delete global.race['rejuvenated'];
            global.race.ascended = false;
            global.race.gods = 'none';
            global.race.old_gods = 'none';
            
            ['Plasmid','AntiPlasmid','Phage','Dark','Harmony','AICore','Artifact','Blood_Stone'].forEach(function (res){
                global.prestige[res] = { count: Number(global.race.simConfig[res]) };
            });
        }
    }
}

function exitSim(){
    if (global.hasOwnProperty('sim')){
        global.stats = deepClone(global.sim.stats);
        global.prestige = deepClone(global.sim.prestige);
        global.genes = deepClone(global.sim.genes);
        global.blood = deepClone(global.sim.blood);
        global.pillars = deepClone(global.sim.pillars);
        global.race = deepClone(global.sim.race);
        delete global['sim'];
        
        global.race.species = 'protoplasm';
        delete global.race['simulation'];

        writeSave();
        if (webWorker.w){
            webWorker.w.terminate();
        }
        window.location.reload();
    }
}

function aiStart(){
    if (global.race['artifical']){
        global.tech['spy'] = 5;
        global.tech['primitive'] = 3;
        global.tech['currency'] = 6;
        global.tech['govern'] = 3;
        global.tech['boot_camp'] = 1;
        global.tech['medic'] = 1;
        global.tech['military'] = 5;
        global.tech['explosives'] = 3;
        global.tech['trade'] = 3;
        global.tech['banking'] = 6;
        global.tech['home_safe'] = 1;
        global.tech['housing'] = 3;
        global.tech['smelting'] = 3;
        global.tech['copper'] = 1;
        global.tech['storage'] = 5;
        global.tech['container'] = 4;
        global.tech['steel_container'] = 3;
        global.tech['mining'] = 4;
        global.tech['pickaxe'] = 2;
        global.tech['hammer'] = 2;
        global.tech['oil'] = 3;
        global.tech['alumina'] = 1;
        global.tech['titanium'] = 1;
        global.tech['foundry'] = 7;
        global.tech['factory'] = 1;
        global.tech['science'] = 7;
        global.tech['high_tech'] = 4;
        global.tech['theology'] = 2;

        if (!global.race['joyless']){
            global.tech['theatre'] = 3;
            global.tech['broadcast'] = 1;
        }

        global.settings.showPowerGrid = true;
        global.settings.showResearch = true;
        global.settings.showCivic = true;
        global.settings.showResources = true;
        global.settings.showMarket = true;
        global.settings.showStorage = true;

        global.resource[global.race.species].display = true;
        global.resource.Knowledge.display = true;
        global.resource.Money.display = true;
        global.resource.Food.display = true;

        global.resource.Money.amount = 1000;

        global.resource.Stone.display = true;
        global.resource.Furs.display = true;
        global.resource.Copper.display = true;
        global.resource.Iron.display = true;
        global.resource.Aluminium.display = true;
        global.resource.Coal.display = true;
        global.resource.Oil.display = true;
        global.resource.Steel.display = true;
        global.resource.Titanium.display = true;
        global.resource.Brick.display = true;
        global.resource.Wrought_Iron.display = true;
        global.resource.Sheet_Metal.display = true;
        global.resource.Crates.display = true;
        global.resource.Containers.display = true;

        if (!global.race['flier']){
            global.tech['cement'] = 5;
            global.resource.Cement.display = true;
        }

        if (!global.race['kindling_kindred'] && !global.race['smoldering']){
            if (global.race['evil']){
                global.tech['reclaimer'] = 3;
                initStruct(actions.city.graveyard); global.city.graveyard.count = 1;
            }
            else {
                global.tech['axe'] = 3;
                global.tech['saw'] = 2;
                initStruct(actions.city.lumber_yard); global.city.lumber_yard.count = 1;
                initStruct(actions.city.sawmill);
            }
            global.resource.Lumber.display = true;
            global.resource.Plywood.display = true;
            global.civic.lumberjack.display = true;
        }
        if (global.race['smoldering']){
            global.resource.Chrysotile.display = true;
        }

        global.resource[global.race.species].max = 0;
        global.resource[global.race.species].amount = 0;
        global.resource.Crates.amount = 10;
        global.resource.Containers.amount = 10;

        global.civic.taxes.display = true;

        global.civic.miner.display = true;
        global.civic.coal_miner.display = true;
        if (!global.race['sappy']){
            global.civic.quarry_worker.display = true;
        }
        global.civic.professor.display = true;
        global.civic.scientist.display = true;
        if (!global.race['flier']){
            global.civic.cement_worker.display = true;
        }
        global.civic.banker.display = true;

        global.city.calendar.day++;
        global.city.market.active = true;
        global.city['power'] = 7.5;
        global.city['powered'] = true;

        initStruct(actions.city.factory);
        initStruct(actions.city.foundry);
        initStruct(actions.city.smelter); addSmelter(1, 'Iron');
        initStruct(actions.city.oil_power); global.city.oil_power.count = 1; global.city.oil_power.on = 1; 
        initStruct(actions.city.coal_power);
        initStruct(actions.city.transmitter); global.city.transmitter.count = 1; global.city.transmitter.on = 1;
        initStruct(actions.city.mine); global.city.mine.count = 1;
        initStruct(actions.city.coal_mine); global.city.coal_mine.count = 1;
        initStruct(actions.city.oil_well); global.city.oil_well.count = 1;
        initStruct(actions.city.oil_depot); global.city.oil_depot.count = 1;
        initStruct(actions.city.cement_plant);  global.city.cement_plant.count = 1;
        initStruct(actions.city.garrison);
        initStruct(actions.city.boot_camp);
        initStruct(actions.city.basic_housing);
        initStruct(actions.city.cottage);
        initStruct(actions.city.apartment);
        initStruct(actions.city.amphitheatre);
        initStruct(actions.city.rock_quarry); global.city.rock_quarry.count = 1;
        initStruct(actions.city.metal_refinery); global.city.metal_refinery.count = 1;
        initStruct(actions.city.shed); global.city.shed.count = 2;
        initStruct(actions.city.storage_yard); global.city.storage_yard.count = 1;
        initStruct(actions.city.warehouse); global.city.warehouse.count = 1;
        initStruct(actions.city.trade);
        initStruct(actions.city.wharf);
        initStruct(actions.city.bank); global.city.bank.count = 1;
        initStruct(actions.city.university); global.city.university.count = 1;
        initStruct(actions.city.library); global.city.library.count = 1;
        initStruct(actions.city.wardenclyffe);
        initStruct(actions.city.temple);

        if (global.race['calm']){
            global.resource.Zen.display = true;
            initStruct(actions.city.meditation);
        }
        if (global.race['cannibalize']){
            initStruct(actions.city.s_alter);
        }
        if (global.race['magnificent']){
            initStruct(actions.city.shrine);
        }

        global.civic.govern.type = 'technocracy';
        drawCity();
        drawTech();
    }
}

function cataclysm(){
    if (global.race['cataclysm']){
        global.tech['unify'] = 2;
        global.tech['spy'] = 5;
        global.tech['primitive'] = 3;
        global.tech['currency'] = 6;
        global.tech['govern'] = 3;
        global.tech['boot_camp'] = 1;
        global.tech['medic'] = 1;
        global.tech['military'] = 5;
        global.tech['marines'] = 1;
        global.tech['explosives'] = 3;
        global.tech['trade'] = 3;
        global.tech['wharf'] = 1;
        global.tech['banking'] = 6;
        global.tech['gambling'] = 1;
        global.tech['home_safe'] = 1;
        global.tech['housing'] = 3;
        global.tech['smelting'] = 3;
        global.tech['copper'] = 1;
        global.tech['storage'] = 5;
        global.tech['container'] = 4;
        global.tech['steel_container'] = 3;
        global.tech['mining'] = 4;
        global.tech['oil'] = 7;
        global.tech['mass'] = 1;
        global.tech['alumina'] = 1;
        global.tech['titanium'] = 2;
        global.tech['polymer'] = 2;
        global.tech['uranium'] = 4;
        global.tech['foundry'] = 7;
        global.tech['factory'] = 1;
        global.tech['theatre'] = 3;
        global.tech['broadcast'] = 2;
        global.tech['mine_conveyor'] = 1;
        global.tech['science'] = 9;
        global.tech['high_tech'] = 7;
        global.tech['genetics'] = 1;
        global.tech['theology'] = 2;
        global.tech['space'] = 6;
        global.tech['solar'] = 3;
        global.tech['luna'] = 2;
        global.tech['hell'] = 1;
        global.tech['mars'] = 5;
        global.tech['gas_giant'] = 1;
        global.tech['gas_moon'] = 2;
        global.tech['asteroid'] = 3;
        global.tech['satellite'] = 1;
        global.tech['space_explore'] = 4;
        global.tech['genesis'] = 2;

        // Begin with a biodome: joyless is incompatible with Cataclysm
        if (global.race['joyless']) {
            delete global.race['joyless'];
        }

        global.settings.showSpace = true;
        global.settings.space.home = true;
        global.settings.space.moon = true;
        global.settings.space.red = true;
        global.settings.space.hell = true;
        global.settings.space.sun = true;
        global.settings.space.gas = true;
        global.settings.space.gas_moon = true;
        global.settings.space.belt = true;
        global.settings.space.dwarf = true;

        global.settings.showCity = false;
        global.settings.showIndustry = true;
        global.settings.showPowerGrid = true;
        global.settings.showResearch = true;
        global.settings.showCivic = true;
        global.settings.showMil = true;
        global.settings.showResources = true;
        global.settings.showMarket = true;
        global.settings.showStorage = true;
        global.settings.civTabs = 1;
        global.settings.spaceTabs = 1;
        global.settings.showGenetics = true;
        global.settings.arpa.physics = true;

        global.resource[global.race.species].display = true;
        global.resource.Knowledge.display = true;
        global.resource.Money.display = true;
        global.resource.Food.display = true;

        global.resource.Stone.display = true;
        global.resource.Furs.display = true;
        global.resource.Copper.display = true;
        global.resource.Iron.display = true;
        global.resource.Aluminium.display = true;
        global.resource.Coal.display = true;
        global.resource.Oil.display = true;
        global.resource.Uranium.display = true;
        global.resource.Steel.display = true;
        global.resource.Titanium.display = true;
        global.resource.Alloy.display = true;
        global.resource.Polymer.display = true;
        global.resource.Iridium.display = true;
        global.resource.Helium_3.display = true;
        global.resource.Brick.display = true;
        global.resource.Wrought_Iron.display = true;
        global.resource.Sheet_Metal.display = true;
        global.resource.Mythril.display = true;
        global.resource.Crates.display = true;
        global.resource.Containers.display = true;

        if (!global.race['flier']){
            global.resource.Cement.display = true;
            global.resource.Cement.max = 75000;
            global.resource.Cement.amount = 75000;
        }
        if (!global.race['kindling_kindred'] && !global.race['smoldering']){
            global.resource.Lumber.display = true;
            global.resource.Plywood.display = true;
            global.resource.Lumber.max = 90000;
            global.resource.Lumber.amount = 90000;
            global.resource.Plywood.amount = 50000;
        }
        if (global.race['smoldering']){
            global.resource.Chrysotile.display = true;
            global.resource.Chrysotile.max = 90000;
            global.resource.Chrysotile.amount = 90000;
        }

        global.resource[global.race.species].max = 8;
        global.resource[global.race.species].amount = 8;
        global.resource.Crates.amount = 20;
        global.resource.Containers.amount = 20;
        global.resource.Money.max = 225000;
        global.resource.Money.amount = 225000;
        global.resource.Food.max = 1000;
        global.resource.Food.amount = 1000;
        global.resource.Oil.max = 1000;
        global.resource.Oil.amount = 1000;
        global.resource.Helium_3.max = 1000;
        global.resource.Helium_3.amount = 1000;
        global.resource.Uranium.max = 1000;
        global.resource.Uranium.amount = 1000;
        global.resource.Stone.max = 90000;
        global.resource.Stone.amount = 90000;
        global.resource.Furs.max = 40000;
        global.resource.Furs.amount = 40000;
        global.resource.Copper.max = 75000;
        global.resource.Copper.amount = 75000;
        global.resource.Iron.max = 75000;
        global.resource.Iron.amount = 75000;
        global.resource.Steel.max = 75000;
        global.resource.Steel.amount = 75000;
        global.resource.Aluminium.max = 75000;
        global.resource.Aluminium.amount = 75000;
        global.resource.Titanium.max = 75000;
        global.resource.Titanium.amount = 75000;
        global.resource.Coal.max = 10000;
        global.resource.Coal.amount = 10000;
        global.resource.Alloy.max = 20000;
        global.resource.Alloy.amount = 20000;
        global.resource.Polymer.max = 20000;
        global.resource.Polymer.amount = 20000;
        global.resource.Iridium.max = 1000;
        global.resource.Iridium.amount = 1000;
        global.resource.Brick.amount = 50000;
        global.resource.Wrought_Iron.amount = 50000;
        global.resource.Sheet_Metal.amount = 50000;
        global.resource.Mythril.amount = 8000;

        global.resource.Iridium.crates = 5;
        global.resource.Iridium.containers = 5;

        global.civic.taxes.display = true;

        global.civic.professor.display = true;
        global.civic.scientist.display = true;
        global.civic.colonist.display = true;
        global.civic.space_miner.display = true;
        global.civic.craftsman.display = true;

        if (!global.race['flier']){
            global.tech['cement'] = 5;
            global.civic.cement_worker.display = true;
            global.civic.cement_worker.max = jobStack(1);
            global.civic.cement_worker.workers = jobStack(1);
        }

        global.civic.colonist.max = jobStack(4);
        global.civic.colonist.workers = jobStack(4);
        global.civic.space_miner.max = jobStack(3);
        global.civic.space_miner.workers = jobStack(2);
        global.civic.professor.max = jobStack(1);
        global.civic.professor.workers = jobStack(1);

        global.city.calendar.day++;
        global.city.market.active = true;
        global.city['power'] = 0;
        global.city['powered'] = true;

        if (global.race['artifical']){
            initStruct(actions.city.transmitter);
        }
        initStruct(actions.city.factory);
        initStruct(actions.city.foundry);
        initStruct(actions.city.smelter); addSmelter(1, 'Iron'); addSmelter(1, 'Steel');
        initStruct(actions.city.fission_power);
        initStruct(actions.city.oil_power);
        initStruct(actions.city.coal_power);
        initStruct(actions.city.mass_driver);
        initStruct(actions.city.mine);
        initStruct(actions.city.coal_mine);
        initStruct(actions.city.oil_well);
        initStruct(actions.city.oil_depot);
        initStruct(actions.city.garrison);
        initStruct(actions.city.basic_housing);
        initStruct(actions.city.cottage);
        initStruct(actions.city.apartment);
        initStruct(actions.city.amphitheatre);
        initStruct(actions.city.casino);
        initStruct(actions.city.rock_quarry);
        initStruct(actions.city.metal_refinery);
        initStruct(actions.city.storage_yard);
        initStruct(actions.city.warehouse);
        initStruct(actions.city.trade);
        initStruct(actions.city.wharf);
        initStruct(actions.city.bank);
        initStruct(actions.city.tourist_center);
        initStruct(actions.city.university);
        initStruct(actions.city.library);
        initStruct(actions.city.wardenclyffe);
        initStruct(actions.city.biolab);
        initStruct(actions.city.lumber_yard);
        initStruct(actions.city.sawmill);
        initStruct(actions.city.temple);

        initStruct(actions.space.spc_home.satellite); global.space.satellite.count = 1;
        initStruct(actions.space.spc_home.propellant_depot); global.space.propellant_depot.count = 1;
        initStruct(actions.space.spc_home.gps); global.space.gps.count = 4;
        initStruct(actions.space.spc_home.nav_beacon); global.space.nav_beacon.count = 1; global.space.nav_beacon.on = 1;
        initStruct(actions.space.spc_moon.moon_base); global.space.moon_base.count = 1; global.space.moon_base.on = 1; global.space.moon_base.support = 3; global.space.moon_base.s_max = 3;
        initStruct(actions.space.spc_moon.iridium_mine); global.space.iridium_mine.count = 1; global.space.iridium_mine.on = 1;
        initStruct(actions.space.spc_moon.helium_mine); global.space.helium_mine.count = 1; global.space.helium_mine.on = 1;
        initStruct(actions.space.spc_moon.observatory); global.space.observatory.count = 1; global.space.observatory.on = 1;
        initStruct(actions.space.spc_red.spaceport); global.space.spaceport.count = 2; global.space.spaceport.on = 2; global.space.spaceport.support = 8; global.space.spaceport.s_max = 10;
        initStruct(actions.space.spc_red.red_tower); global.space.red_tower.count = 1; global.space.red_tower.on = 1;
        initStruct(actions.space.spc_red.living_quarters); global.space.living_quarters.count = 4; global.space.living_quarters.on = 4;
        initStruct(actions.space.spc_red.vr_center);
        initStruct(actions.space.spc_red.garage); global.space.garage.count = 1;
        initStruct(actions.space.spc_red.red_mine); global.space.red_mine.count = 1; global.space.red_mine.on = 1;
        initStruct(actions.space.spc_red.fabrication); global.space.fabrication.count = 1; global.space.fabrication.on = 1;
        initStruct(actions.space.spc_red.red_factory); global.space.red_factory.count = 1; global.space.red_factory.on = 1;
        initStruct(actions.space.spc_red.exotic_lab); global.space.exotic_lab.count = 1; global.space.exotic_lab.on = 1;
        initStruct(actions.space.spc_red.ziggurat);
        initStruct(actions.space.spc_red.space_barracks); global.space.space_barracks.count = 1; global.space.space_barracks.on = 1;
        initStruct(actions.space.spc_red.biodome); global.space.biodome.count = 2; global.space.biodome.on = 2;
        initStruct(actions.space.spc_hell.geothermal); global.space.geothermal.count = 2; global.space.geothermal.on = 2;
        initStruct(actions.space.spc_hell.spc_casino);
        initStruct(actions.space.spc_hell.swarm_plant);
        initStruct(actions.space.spc_sun.swarm_control); global.space.swarm_control.count = 5; global.space.swarm_control.support = 40; global.space.swarm_control.s_max = 50;
        initStruct(actions.space.spc_sun.swarm_satellite); global.space.swarm_satellite.count = 40;
        initStruct(actions.space.spc_gas.gas_mining); global.space.gas_mining.count = 2; global.space.gas_mining.on = 2;
        initStruct(actions.space.spc_gas.gas_storage); global.space.gas_storage.count = 1;
        initStruct(actions.space.spc_gas_moon.outpost);
        initStruct(actions.space.spc_gas_moon.drone);
        initStruct(actions.space.spc_gas_moon.oil_extractor); global.space.oil_extractor.count = 2; global.space.oil_extractor.on = 2;
        initStruct(actions.space.spc_belt.space_station); global.space.space_station.count = 1; global.space.space_station.on = 1; global.space.space_station.s_max = 3;
        initStruct(actions.space.spc_belt.iridium_ship); global.space.iridium_ship.count = 1; global.space.iridium_ship.on = 1;
        initStruct(actions.space.spc_belt.elerium_ship);
        initStruct(actions.space.spc_belt.iron_ship); global.space.iron_ship.count = 1; global.space.iron_ship.on = 1;
        initStruct(actions.space.spc_dwarf.elerium_contain);

        global.civic['garrison'] = {
            display: true,
            disabled: false,
            progress: 0,
            tactic: 0,
            workers: 2,
            wounded: 0,
            raid: 0,
            max: 2
        };

        drawCity();
        drawTech();
        renderSpace();
        arpa('Physics');
        loadFoundry();
    }
}

function iceAgeStart(){
    if(global.race['iceage']){
        global.settings.showCity = false;
        global.settings.showUnderground = true;
        global.settings.showResearch = true;

        global.settings.civTabs = 1;
        global.settings.spaceTabs = 8;

        global.settings.showUnderground = true;
        global.resource.Lumber.display = false;
        global.resource.Stone.display = true;

        global.resource.Lumber.amount = 0;
        global.resource.Stone.amount = 0;

        global.city.calendar.temp = 0;
        global.city.calendar.weather = 0;
        global.city.calendar.wind = 0;
        global.city.calendar.season = 3;

        if(!global.aberrants){
            global.aberrants = {
                trees: {
                    mutations: 0,
                    traits: { }
                },
                herbivores: {
                    count: 0,
                    slain: 0,
                    traits: { },
                    fight_log: []
                },
                carnivores: {
                    count: 0,
                    slain: 0,
                    traits: { },
                    fight_log: []
                },
                scavengers: {
                    count: 0,
                    slain: 0,
                    traits: { },
                    fight_log: []
                }
            }
        }
        if(global.race['deconstructor']){
            initStruct(actions.underground.cave.nanite_factory); global.underground.nanite_factory.count = 1;
        }
        delete global.aberrants.trees.traits.empowered;
        delete global.aberrants.herbivores.traits.empowered;
        delete global.aberrants.carnivores.traits.empowered;
        delete global.aberrants.scavengers.traits.empowered;

        if(global.race['kindling_kindred']){
            global.race['iron_wood'] = global.race['kindling_kindred'];
            delete global.race['kindling_kindred'];
        }

        initStruct(actions.surface.thruster_site.giant_thrusters);

        renderUnderground();
    }
}

export function fanaticism(god){
    if (['custom','hybrid','nano'].includes(god) && global.race['warlord']){
        grantRandomMinorTrait(3,true);
        arpa('Genetics');
    }
    else {
        switch (races[god].fanaticism){
            case 'smart':
                if (global.race['dumb']){
                    grantRandomMinorTrait(3,true);
                    arpa('Genetics');
                }
                else {
                    fanaticTrait('smart');
                }
                break;
            case 'infectious':
                fanaticTrait('infectious');
                if (global.race.species === 'human'){
                    unlockAchieve(`infested`);
                }
                break;
            case 'blood_thirst':
                fanaticTrait('blood_thirst');
                if (global.race.species === 'entish'){
                    unlockAchieve(`madagascar_tree`);
                }
                break;
            case 'none':
                grantRandomMinorTrait(3,true);
                arpa('Genetics');
                break;
            case 'kindling_kindred':
                fanaticTrait(races[god].fanaticism);
                break;
            default:
                fanaticTrait(races[god].fanaticism);
                break;
        }
    }
    if (global.race['warlord']){
        global.race.absorbed.push(god);
    }
}

export function absorbRace(race){
    if (global.race['warlord']){
        fanaticTrait(races[race].fanaticism, 0.25);
        if (!global.race.absorbed.includes(race)){
            global.race.absorbed.push(race);
        }
    }
}

function fanaticTrait(trait,rank){
    if ((global.race['warlord'] || global.race['iceage']) && trait === 'kindling_kindred'){ trait = 'iron_wood'; }
    else if (global.race['warlord'] && trait === 'spiritual'){ trait = 'unified'; }
    else if (global.race['warlord'] && trait === 'blood_thirst'){ trait = 'apex_predator'; }
    if (global.race[trait]){
// Increase a held trait by 0.5 rank; rank 2 grants a minor trait.
        if (!setTraitRank(trait, { by: 0.5 })){
            grantRandomMinorTrait(3,true);
        }
        else if (trait === 'imitation'){
            setImitation(true);
        }
        else if (trait === 'shapeshifter'){
            shapeShift(global.race['ss_genus']);
        }
    }
    else {
        if (global.race['warlord']){
            global.race[trait] = rank ?? 0.5;
        }
        else {
            global.race[trait] = rank ?? 1;
        }
// Fanaticism revelations become slotless, full-rank emergent traits.
        markFanaticTrait(trait);
        cleanAddTrait(trait);
    }
    arpa('Genetics');
}

export function resQueue(){
    if (!global.settings.tabLoad && global.settings.civTabs !== 3){
        return;
    }
    clearResDrag();
    clearElement($('#resQueue'));
    $('#resQueue').append($(`
        <h2 class="has-text-success">${loc('research_queue')} ({{ queue.length }}/{{ max }})</h2>
        <span id="pauserqueue" class="${global.r_queue.pause ? 'pause' : 'play'}" role="button" @click="pauseRQueue()" :aria-label="pausedesc()"></span>
    `));

    let queue = $(`<ul class="buildList"></ul>`);
    $('#resQueue').append(queue);

    queue.append($(`<li v-for="(item, index) in queue"><a v-bind:id="setID(index)" class="queued" v-bind:class="{ 'qany': item.qa }" @click="remove(index)" role="link"><span class="has-text-warning">{{ item.label }}</span> [<span v-bind:class="{ 'has-text-danger': item.cna, 'has-text-success': !item.cna && item.req, 'has-text-caution': !item.req && !item.cna }">{{ time(item.time) }}</span>]</a></li>`));

    try {
        vBind({
            el: '#resQueue',
            data: global.r_queue,
            methods: {
                remove(index){
                    clearPopper(`rq${global.r_queue.queue[index].id}`);
                    global.r_queue.queue.splice(index,1);
                    resQueue();
                    drawTech();
                },
                setID(index){
                    return `rq${global.r_queue.queue[index].id}`;
                },
                pauseRQueue(){
                    $(`#pauserqueue`).removeClass('play');
                    $(`#pauserqueue`).removeClass('pause');
                    if (global.r_queue.pause){
                        global.r_queue.pause = false;
                        $(`#pauserqueue`).addClass('play');
                    }
                    else {
                        global.r_queue.pause = true;
                        $(`#pauserqueue`).addClass('pause');
                    }
                },
                pausedesc(){
                    return global.r_queue.pause ? loc('r_queue_play') : loc('r_queue_pause');
                },
                time(time){
                    return timeFormat(time);
                }
            }
        });
        resDragQueue();
    }
    catch {
        global.r_queue.queue = [];
    }
}

export function clearResDrag(){
    let el = $('#resQueue .buildList')[0];
    if (el){
        let sort = Sortable.get(el);
        if (sort){
            sort.destroy();
        }
    }
}

function resDragQueue(){
    let el = $('#resQueue .buildList')[0];
    if (el){
        Sortable.create(el,{
            onEnd(e){
                let order = global.r_queue.queue;
                order.splice(e.newDraggableIndex, 0, order.splice(e.oldDraggableIndex, 1)[0]);
                global.r_queue.queue = order;
                resQueue();
            }
        });
    }
    attachQueuePopovers();
}

function attachQueuePopovers(){
    for (let i=0; i<global.r_queue.queue.length; i++){
        let id = `rq${global.r_queue.queue[i].id}`;
        clearPopper(id);

        let c_action;
        let segments = global.r_queue.queue[i].id.split("-");
        c_action = actions[segments[0]][segments[1]];

        let qClasses = c_action.hasOwnProperty('class') ? c_action.class : false;
        if (segments[0] === 'tech' && c_action['wide'] && !qClasses){
            qClasses = 'has-background-light has-text-dark pop-desc w30';
        }

        popover(id,function(){ return undefined; },{
            in: function(obj){
                actionDesc(obj.popper,c_action,global[segments[0]][segments[1]],false);
            },
            out: function(){
                clearPopper(id);
            },
            wide: c_action['wide'],
            classes: qClasses
        });
    }
}

function bananaPerk(val){
    if (global.stats.achieve['banana'] && global.stats.achieve.banana.l >= 5){
        return val - 0.01;
    }
    return val;
}

export function bank_vault(){
    let vault = 1800;
    if (global.tech['vault'] >= 1){
        vault = (global.tech['vault'] + 1) * 7500;
    }
    else if (global.tech['banking'] >= 5){
        vault = 9000;
    }
    else if (global.tech['banking'] >= 3){
        vault = 4000;
    }
    if (global.race['paranoid']){
        vault *= 1 - (traits.paranoid.vars()[0] / 100);
    }
    if (global.race['hoarder']){
        vault *= 1 + (traits.hoarder.vars()[0] / 100);
    }
    let fathom = fathomCheck('dracnid');
    if (fathom > 0){
        vault *= 1 + (traits.hoarder.vars(1)[0] / 100 * fathom);
    }
    if (global.tech.banking >= 7){
        vault *= 1 + highPopAdjust(workerScale(global.civic.banker.workers,'banker') * 0.05);
    }
    if (global.tech.banking >= 8){
        vault += highPopAdjust(25 * global.resource[global.race.species].amount);
    }
    if (global.tech['stock_exchange']){
        vault *= 1 + (global.tech['stock_exchange'] * 0.1);
    }
    if (global.tech['world_control']){
        vault *= 1.25;
    }
    if (global.race['truepath']){
        vault *= 1.25;
    }
    if (global.blood['greed']){
        vault *= 1 + (global.blood.greed / 100);
    }
    if (global.stats.achieve['wheelbarrow']){
        vault *= 1 + (global.stats.achieve.wheelbarrow.l / 50);
    }
    if (global.race['inflation']){
        vault *= 1 + (global.race.inflation / 125);
    }
    if (global.tech['ai_core'] && global.tech.ai_core >= 4){
        let citadel = p_on['citadel'] || 0;
        vault *= 1 + hugeAdjust(citadel / 100);
    }
    let rskVal = govActive('risktaker',0);
    if (rskVal){
        vault *= 1 + (rskVal / 100);
    }
    return vault;
}

export function start_cataclysm(){
    if (global.race['start_cataclysm']){
        delete global.race['start_cataclysm'];
        sentience();
    }
}

export function start_iceage(){
    if (global.race['start_iceage']){
        delete global.race['start_iceage'];
        sentience();
    }
}

export function thrusterProjection(){
    let gains = calcPrestige('thruster');
    let plasmidType = global.race.universe === 'antimatter' ? loc('resource_AntiPlasmid_plural_name') : loc('resource_Plasmid_plural_name');
    let desc = `<div class="has-text-advanced">${loc('interstellar_ascension_trigger_effect2',[gains.plasmid,plasmidType])}</div>
        <div class="has-text-advanced">${loc('interstellar_ascension_trigger_effect2',[gains.phage,loc('resource_Phage_name')])}</div>
        <div class="has-text-advanced">${loc('interstellar_ascension_trigger_effect2',[gains.dark,loc('resource_Dark_name')])}</div>`;
    if(!global.race['iceage']){
        desc += `<div>${loc('city_giant_thrusters_effect1')}</div>`;
    }
    else{
        let project = thrusterOrbitProjection();
        desc += `<div class="has-text-advanced">${loc('interstellar_ascension_trigger_effect2',[gains.fossil,loc('resource_Fossil_name')])}</div>`;
        desc += `<div>${loc('city_giant_thrusters_effect2', [project.min, project.max])}</div>`;
    }
    return desc;
}

var callback_repeat = new Map();
export function doCallbacks(){
    for (const [[c_action, func], args] of callback_queue){
        // If the function returns true, then it wants to be called again in the future
        if (c_action[func](...args)){
            callback_repeat.set([c_action, func], args);
        }
    }
    // Remove all registered callbacks, then reinsert any callbacks that want to be repeated
    callback_queue.clear();
    for (const [[c_action, func], args] of callback_repeat){
        callback_queue.set([c_action, func], args);
    }
    callback_repeat.clear();
}
