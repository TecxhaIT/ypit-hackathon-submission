'use strict';

  const {Model} = require('sequelize');
  module.exports = (sequelize,DataTypes)=>{
  class classrooms extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      classrooms.belongsTo(models.schools,{
        foreignKey:"school_id",
        onDelete:"SET NULL",
        as:"calendar"
      })
    }
  };
  classrooms.init({
    school_id: DataTypes.INTEGER,
    acad_year_id:{ 
      type:DataTypes.INTEGER,
      references:{
        model:"academic_calendars",
        key:"id",
       },
      },
    title: DataTypes.STRING,
    description: DataTypes.STRING,
    capacity: DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'classrooms',
    tableName: "classrooms"

  });
      return classrooms;
  }