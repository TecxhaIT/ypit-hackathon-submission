'use strict';

const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class schools extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.hasMany(models.StudentRecords,{foreignKey:'school_id'})
      this.hasMany(models.grade_levels,{foreignKey:'school_id'})
      this.hasMany(models.marking_periods,{foreignKey:'school_id'})
      this.hasMany(models.academic_calendar,{foreignKey:'school_id'})
      this.hasMany(models.remarks,{foreignKey:"school_id"})
      this.hasMany(models.skills,{foreignKey:"school_id"})
      this.hasMany(models.skill_type,{foreignKey:"school_id"})
      this.hasMany(models.Grade,{foreignKey:'school_id'})
      this.hasMany(models.sections,{foreignKey:'school_id'})
      this.hasMany(models.subjects,{foreignKey:'school_id'})
      this.hasOne(models.school_principal,{foreignKey:'school_id'})
      this.belongsTo(models.schoolType,{foreignKey:'type_id'})
    }
  }
  schools.init({
    name: DataTypes.STRING,
    address: DataTypes.TEXT,
    email: DataTypes.STRING,
    generic_name: DataTypes.STRING,
    principal: DataTypes.STRING,
    phone: DataTypes.STRING,
    telephone: DataTypes.STRING,
    nationality: DataTypes.STRING,
    state: DataTypes.STRING,
    lga: DataTypes.STRING,
    logo: DataTypes.STRING,
    active: DataTypes.BOOLEAN,
    maintenance: DataTypes.BOOLEAN,
    maintenance_msg: DataTypes.STRING,
    owner_id:DataTypes.INTEGER,
    branch_id:DataTypes.INTEGER,
    type_id:DataTypes.INTEGER,
    use_global_subjects:DataTypes.BOOLEAN,
    curriculum_id:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'schools',
    tableName: "schools"

  });
return schools;
}