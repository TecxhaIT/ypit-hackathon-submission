'use strict';
  
    const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class grade_levels extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.grade_levels,{foreignKey:'next_grade_id',as:'nextGrade'})
      this.hasMany(models.StudentRecords,{foreignKey:'my_class_id'})
      this.hasMany(models.sections,{foreignKey:'my_class_id'})
      this.belongsTo(models.schools,{foreignKey:'school_id'})
      this.hasMany(models.subjects,{foreignKey:'my_class_id'})
      this.belongsTo(models.classTemplate,{foreignKey:'class_template_id'})
    }
  }
  grade_levels.init({
    school_id: DataTypes.INTEGER,
    acad_year_id: DataTypes.INTEGER,
    title: DataTypes.STRING,
    short_name: DataTypes.STRING,
    next_grade_id: DataTypes.INTEGER,
    class_template_id: DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'grade_levels',
    tableName: "grade_levels"

  });
  return grade_levels;
  }